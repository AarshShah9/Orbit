/**
 * Sync existing Clerk users to local database
 * Run with: npx tsx scripts/sync-clerk-users.ts
 */
import { createClerkClient } from '@clerk/backend';
import { db } from '../src/server/db';

async function syncClerkUsers() {
  console.log('Starting Clerk user sync...');

  // Get Clerk secret key from environment
  const clerkSecretKey = process.env.CLERK_SECRET_KEY;
  if (!clerkSecretKey) {
    console.error('❌ CLERK_SECRET_KEY is not set in environment variables');
    process.exit(1);
  }

  try {
    // Create Clerk client
    const clerk = createClerkClient({ secretKey: clerkSecretKey });
    const clerkUsers = await clerk.users.getUserList({ limit: 500 });

    console.log(`Found ${clerkUsers.totalCount} users in Clerk`);

    let syncedCount = 0;
    let skippedCount = 0;

    for (const clerkUser of clerkUsers.data) {
      // Check if user already exists in database
      const existingUser = await db.user.findUnique({
        where: { clerkId: clerkUser.id },
      });

      if (existingUser) {
        console.log(`⏭️  Skipping ${clerkUser.username || clerkUser.id} (already exists)`);
        skippedCount++;
        continue;
      }

      // Get primary email
      const primaryEmail = clerkUser.emailAddresses.find(
        (email) => email.id === clerkUser.primaryEmailAddressId
      );

      if (!primaryEmail) {
        console.warn(`⚠️  Skipping user ${clerkUser.id} - no primary email`);
        skippedCount++;
        continue;
      }

      // Generate username if not provided
      let finalUsername = clerkUser.username || primaryEmail.emailAddress.split('@')[0] || 'user';

      // Ensure username is unique
      let suffix = 1;
      while (await db.user.findUnique({ where: { username: finalUsername } })) {
        finalUsername = `${clerkUser.username || 'user'}${suffix}`;
        suffix++;
      }

      // Create user in database
      const user = await db.user.create({
        data: {
          clerkId: clerkUser.id,
          email: primaryEmail.emailAddress,
          username: finalUsername,
        },
      });

      // Create profile if name is provided
      if (clerkUser.firstName || clerkUser.lastName) {
        await db.profile.create({
          data: {
            userId: user.id,
            firstName: clerkUser.firstName || null,
            lastName: clerkUser.lastName || null,
          },
        });
      }

      console.log(`✅ Synced user: ${user.username} (${user.clerkId})`);
      syncedCount++;
    }

    console.log('\n✨ Sync complete!');
    console.log(`   ✅ Synced: ${syncedCount} users`);
    console.log(`   ⏭️  Skipped: ${skippedCount} users`);
  } catch (error) {
    console.error('❌ Error syncing users:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

syncClerkUsers();