import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { Webhook } from 'svix';
import type { WebhookEvent } from '@clerk/nextjs/server';
import { db } from '~/server/db';

/**
 * Clerk Webhook Handler
 */
export async function POST(req: Request) {
  // Get the webhook signing secret from environment
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SIGNING_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error('[Clerk Webhook] CLERK_WEBHOOK_SIGNING_SECRET is not set');
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    );
  }

  // Get headers for signature verification
  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    console.error('[Clerk Webhook] Missing svix headers');
    return NextResponse.json(
      { error: 'Missing svix headers' },
      { status: 400 }
    );
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret
  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  // Verify the webhook signature
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('[Clerk Webhook] Signature verification failed:', err);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  // Handle the webhook event
  const eventType = evt.type;
  console.log(`[Clerk Webhook] Received event: ${eventType}`);

  try {
    switch (eventType) {
      case 'user.created': {
        const { id, email_addresses, username, first_name, last_name } = evt.data;
        
        // Get primary email
        const primaryEmail = email_addresses.find(
          (email) => email.id === evt.data.primary_email_address_id
        );

        if (!primaryEmail) {
          console.error('[Clerk Webhook] No primary email found for user');
          return NextResponse.json(
            { error: 'No primary email found' },
            { status: 400 }
          );
        }

        // Generate username if not provided
        let finalUsername = username || primaryEmail.email_address.split('@')[0] || 'user';
        
        // Ensure username is unique
        let suffix = 1;
        while (await db.user.findUnique({ where: { username: finalUsername } })) {
          finalUsername = `${username || 'user'}${suffix}`;
          suffix++;
        }

        // Create user in database
        const user = await db.user.create({
          data: {
            clerkId: id,
            email: primaryEmail.email_address,
            username: finalUsername,
            interests: [],
            links: [],
          },
        });

        // Optionally create profile if we have name data
        if (first_name || last_name) {
          await db.profile.create({
            data: {
              userId: user.id,
              firstName: first_name || null,
              lastName: last_name || null,
            },
          });
        }

        console.log(`[Clerk Webhook] Created user: ${user.username} (${user.clerkId})`);
        break;
      }

      default:
        console.log(`[Clerk Webhook] Unhandled event type: ${eventType}`);
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error(`[Clerk Webhook] Error processing ${eventType}:`, error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

