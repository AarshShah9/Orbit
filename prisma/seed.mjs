import { PrismaClient } from '@prisma/client';
import { createClerkClient } from '@clerk/clerk-sdk-node';

const prisma = new PrismaClient();

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

// CONFIGURATION
const CONFIG = {
  defaultPassword: 'DemoPassword123!',
  backupCodes: ['123456', '111111'],
};

// MODERATOR ACCOUNT
const MODERATOR = {
  email: 'mod@orbit.dev',
  password: 'ModeratorTest123!',
  username: 'orbit_moderator',
  firstName: 'Orbit',
  lastName: 'Moderator',
  bio: 'Official Orbit moderator account for content moderation.',
};

// ADMIN ACCOUNT
const ADMIN = {
  email: 'admin@orbit.dev',
  password: 'AdTestMin123!',
  username: 'orbit_admin',
  firstName: 'Orbit',
  lastName: 'Admin',
  bio: 'Official Orbit admin account with full privileges.',
};

// CURATED CATEGORIES WITH INTERESTS
const CATEGORIES = [
  {
    name: 'Music',
    interests: ['Guitar', 'Piano', 'Hip-Hop', 'Electronic Music', 'Jazz', 'Singing', 'Music Production', 'Concert Going', 'Vinyl Collecting'],
  },
  {
    name: 'Gaming',
    interests: ['PC Gaming', 'PlayStation', 'Nintendo Switch', 'Retro Gaming', 'Esports', 'RPGs', 'FPS Games', 'Indie Games', 'Game Streaming'],
  },
  {
    name: 'Sports',
    interests: ['Basketball', 'Soccer', 'Football', 'Tennis', 'Running', 'Swimming', 'Cycling', 'Yoga', 'Martial Arts'],
  },
  {
    name: 'Technology',
    interests: ['Web Development', 'AI & Machine Learning', 'Mobile Apps', 'Cybersecurity', 'Cloud Computing', 'Open Source', 'Gadgets', 'Smart Home'],
  },
  {
    name: 'Art & Design',
    interests: ['Digital Art', 'Photography', 'Graphic Design', 'UI/UX Design', 'Illustration', 'Street Art', 'Sculpture', 'Art History'],
  },
  {
    name: 'Food & Cooking',
    interests: ['Home Cooking', 'Baking', 'Asian Cuisine', 'Italian Food', 'Vegan Cooking', 'BBQ & Grilling', 'Coffee Enthusiast', 'Wine Tasting'],
  },
  {
    name: 'Travel',
    interests: ['Backpacking', 'Road Trips', 'Beach Vacations', 'Mountain Hiking', 'City Exploration', 'Solo Travel', 'Travel Photography', 'Cultural Tourism'],
  },
  {
    name: 'Fitness',
    interests: ['Weightlifting', 'CrossFit', 'HIIT Training', 'Calisthenics', 'Marathon Training', 'Rock Climbing', 'Pilates', 'Nutrition'],
  },
  {
    name: 'Movies & TV',
    interests: ['Sci-Fi Movies', 'Horror Films', 'Documentary', 'Anime', 'K-Drama', 'Marvel/DC', 'Classic Cinema', 'Film Analysis'],
  },
  {
    name: 'Books & Reading',
    interests: ['Fantasy Novels', 'Science Fiction', 'Mystery & Thriller', 'Non-Fiction', 'Biography', 'Poetry', 'Book Clubs', 'Audiobooks'],
  },
];

// PROFANE CATEGORIES (for demo - clearly inappropriate)
const PROFANE_CATEGORIES = [
  { name: 'Hate Speech Central', interests: ['Trolling', 'Harassment'] },
  { name: 'Adult Content', interests: ['NSFW Posting', 'Explicit Material'] },
];

// PROFANE INTERESTS TO ADD TO NORMAL CATEGORIES (for demo)
const PROFANE_INTERESTS = [
  { category: 'Gaming', interest: 'Toxic Gaming Culture' },
  { category: 'Technology', interest: 'Hacking & Exploitation' },
  { category: 'Art & Design', interest: 'Offensive Imagery' },
];

// CURATED USERS WITH PERSONAS
const USERS = [
  {
    username: 'tech_sarah',
    email: 'sarah@demo.orbit.dev',
    firstName: 'Sarah',
    lastName: 'Chen',
    bio: 'Full-stack developer by day, gamer by night. Love building things and breaking high scores.',
    birthday: '1995-03-15',
    interests: ['Web Development', 'AI & Machine Learning', 'PC Gaming', 'Indie Games', 'Coffee Enthusiast', 'Sci-Fi Movies'],
    openToConnections: true,
  },
  {
    username: 'marcus_beats',
    email: 'marcus@demo.orbit.dev',
    firstName: 'Marcus',
    lastName: 'Johnson',
    bio: 'Music producer & audio engineer. Hip-hop head. Always looking for new collabs!',
    birthday: '1992-07-22',
    interests: ['Music Production', 'Hip-Hop', 'Electronic Music', 'Concert Going', 'Vinyl Collecting', 'Gadgets'],
    openToConnections: true,
  },
  {
    username: 'fitness_emma',
    email: 'emma@demo.orbit.dev',
    firstName: 'Emma',
    lastName: 'Rodriguez',
    bio: 'Personal trainer & nutrition coach. Marathon runner. Vegan food lover. Let\'s get fit together!',
    birthday: '1990-11-08',
    interests: ['Marathon Training', 'HIIT Training', 'Nutrition', 'Vegan Cooking', 'Yoga', 'Mountain Hiking'],
    openToConnections: true,
  },
  {
    username: 'alex_pixel',
    email: 'alex@demo.orbit.dev',
    firstName: 'Alex',
    lastName: 'Kim',
    bio: 'UI/UX Designer at a startup. Obsessed with clean interfaces and great user experiences.',
    birthday: '1993-05-30',
    interests: ['UI/UX Design', 'Graphic Design', 'Digital Art', 'Photography', 'Web Development', 'Anime'],
    openToConnections: true,
  },
  {
    username: 'chef_david',
    email: 'david@demo.orbit.dev',
    firstName: 'David',
    lastName: 'Martinez',
    bio: 'Home chef exploring world cuisines. Italian food is life. Coffee snob. Wine enthusiast.',
    birthday: '1988-09-12',
    interests: ['Home Cooking', 'Italian Food', 'Baking', 'Wine Tasting', 'Coffee Enthusiast', 'Travel Photography'],
    openToConnections: true,
  },
  {
    username: 'wanderlust_mia',
    email: 'mia@demo.orbit.dev',
    firstName: 'Mia',
    lastName: 'Thompson',
    bio: 'Digital nomad. 30 countries and counting. Solo travel advocate. Currently somewhere sunny.',
    birthday: '1991-02-28',
    interests: ['Backpacking', 'Solo Travel', 'Travel Photography', 'Cultural Tourism', 'City Exploration', 'Vegan Cooking'],
    openToConnections: true,
  },
  {
    username: 'gamer_jake',
    email: 'jake@demo.orbit.dev',
    firstName: 'Jake',
    lastName: 'Wilson',
    bio: 'Esports enthusiast & streamer. FPS main. Retro gaming collector. Let\'s squad up!',
    birthday: '1998-12-05',
    interests: ['Esports', 'FPS Games', 'PC Gaming', 'Retro Gaming', 'Game Streaming', 'Anime'],
    openToConnections: true,
  },
  {
    username: 'bookworm_nina',
    email: 'nina@demo.orbit.dev',
    firstName: 'Nina',
    lastName: 'Patel',
    bio: 'Librarian & book blogger. Fantasy addict. Running a small book club. Always have recommendations!',
    birthday: '1994-08-19',
    interests: ['Fantasy Novels', 'Science Fiction', 'Book Clubs', 'Poetry', 'Documentary', 'Coffee Enthusiast'],
    openToConnections: true,
  },
  {
    username: 'hoops_tyler',
    email: 'tyler@demo.orbit.dev',
    firstName: 'Tyler',
    lastName: 'Brown',
    bio: 'Basketball lover. Weekend warrior on the courts. Also into lifting and nutrition.',
    birthday: '1996-04-03',
    interests: ['Basketball', 'Weightlifting', 'Nutrition', 'Running', 'PlayStation', 'Marvel/DC'],
    openToConnections: true,
  },
  {
    username: 'photo_lily',
    email: 'lily@demo.orbit.dev',
    firstName: 'Lily',
    lastName: 'Nguyen',
    bio: 'Professional photographer. Landscapes & street art. Travel fuels my creativity.',
    birthday: '1989-06-25',
    interests: ['Photography', 'Street Art', 'Travel Photography', 'City Exploration', 'Film Analysis', 'Classic Cinema'],
    openToConnections: true,
  },
  {
    username: 'coder_raj',
    email: 'raj@demo.orbit.dev',
    firstName: 'Raj',
    lastName: 'Sharma',
    bio: 'Software engineer & open source contributor. Cybersecurity enthusiast. Gaming on weekends.',
    birthday: '1993-10-11',
    interests: ['Open Source', 'Cybersecurity', 'Cloud Computing', 'AI & Machine Learning', 'PC Gaming', 'RPGs'],
    openToConnections: true,
  },
  {
    username: 'yoga_grace',
    email: 'grace@demo.orbit.dev',
    firstName: 'Grace',
    lastName: 'Lee',
    bio: 'Yoga instructor & wellness advocate. Pilates certified. Beach lover. Inner peace seeker.',
    birthday: '1987-01-17',
    interests: ['Yoga', 'Pilates', 'Beach Vacations', 'Meditation', 'Vegan Cooking', 'Audiobooks'],
    openToConnections: true,
  },
  {
    username: 'anime_ken',
    email: 'ken@demo.orbit.dev',
    firstName: 'Ken',
    lastName: 'Tanaka',
    bio: 'Anime & manga enthusiast. K-drama addict. Retro gaming collector. Japanese food lover.',
    birthday: '1997-03-08',
    interests: ['Anime', 'K-Drama', 'Retro Gaming', 'Nintendo Switch', 'Asian Cuisine', 'Illustration'],
    openToConnections: true,
  },
  {
    username: 'climber_sam',
    email: 'sam@demo.orbit.dev',
    firstName: 'Sam',
    lastName: 'O\'Brien',
    bio: 'Rock climbing addict. CrossFit junkie. Mountain hiking on weekends. Adventure seeker.',
    birthday: '1992-09-02',
    interests: ['Rock Climbing', 'CrossFit', 'Calisthenics', 'Mountain Hiking', 'Backpacking', 'BBQ & Grilling'],
    openToConnections: true,
  },
  {
    username: 'jazz_olivia',
    email: 'olivia@demo.orbit.dev',
    firstName: 'Olivia',
    lastName: 'Davis',
    bio: 'Jazz pianist & music teacher. Classical training, jazz soul. Love discovering new artists.',
    birthday: '1990-12-20',
    interests: ['Piano', 'Jazz', 'Singing', 'Concert Going', 'Classic Cinema', 'Wine Tasting'],
    openToConnections: false,
  },
  // FLAGGED USER - has profane interests
  {
    username: 'edgy_user99',
    email: 'edgy@demo.orbit.dev',
    firstName: 'Edgy',
    lastName: 'McEdgeface',
    bio: 'Just here to cause trouble.',
    birthday: '2000-06-06',
    interests: ['Toxic Gaming Culture', 'Trolling', 'PC Gaming', 'FPS Games'],
    openToConnections: true,
    flagged: true,
    numOffences: 3,
  },
  // ANOTHER FLAGGED USER
  {
    username: 'banned_bob',
    email: 'bob@demo.orbit.dev',
    firstName: 'Bob',
    lastName: 'Badactor',
    bio: 'Testing the limits.',
    birthday: '1999-04-01',
    interests: ['Hacking & Exploitation', 'Offensive Imagery', 'Technology'],
    openToConnections: false,
    flagged: true,
    numOffences: 5,
  },
];

// SOCIAL LINKS FOR SOME USERS
const USER_LINKS = {
  'tech_sarah': [
    { type: 'PORTFOLIO_WEBSITE', url: 'https://sarahchen.dev' },
    { type: 'X_TWITTER', url: 'https://twitter.com/tech_sarah' },
  ],
  'marcus_beats': [
    { type: 'INSTAGRAM', url: 'https://instagram.com/marcus_beats' },
    { type: 'TWITCH', url: 'https://twitch.tv/marcus_beats' },
  ],
  'alex_pixel': [
    { type: 'PORTFOLIO_WEBSITE', url: 'https://alexkim.design' },
    { type: 'INSTAGRAM', url: 'https://instagram.com/alex_pixel' },
  ],
  'photo_lily': [
    { type: 'PORTFOLIO_WEBSITE', url: 'https://lilynguyen.photography' },
    { type: 'INSTAGRAM', url: 'https://instagram.com/photo_lily' },
  ],
  'gamer_jake': [
    { type: 'TWITCH', url: 'https://twitch.tv/gamer_jake' },
    { type: 'X_TWITTER', url: 'https://twitter.com/gamer_jake' },
  ],
};

// HELPER FUNCTIONS
async function createClerkUser(email, password, username, firstName, lastName) {
  try {
    const clerkUser = await clerkClient.users.createUser({
      emailAddress: [email],
      password: password,
      username: username,
      firstName: firstName,
      lastName: lastName,
      skipPasswordChecks: true,
      backupCodes: CONFIG.backupCodes,
    });
    return clerkUser;
  } catch (error) {
    console.error(`Error creating Clerk user ${email}:`, error.message);
    return null;
  }
}

async function clearClerkUsers() {
  console.log('  Clearing Clerk users...');
  let count = 0;
  try {
    let hasMore = true;
    while (hasMore) {
      const userList = await clerkClient.users.getUserList({ limit: 100 });
      if (userList.length === 0) {
        hasMore = false;
        break;
      }
      for (const user of userList) {
        await clerkClient.users.deleteUser(user.id);
        count++;
      }
    }
    console.log(`Deleted ${count} Clerk users`);
  } catch (error) {
    console.error('Could not clear Clerk users:', error.message);
  }
}

// MAIN SEED FUNCTION

async function main() {
  console.log('Orbit Demo Seed Script');

  if (!process.env.CLERK_SECRET_KEY) {
    console.error('ERROR: CLERK_SECRET_KEY not set.');
    process.exit(1);
  }

  // STEP 1: Clear existing data
  console.log('Step 1: Clearing existing data...');
  await clearClerkUsers();

  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
      flagged_users,
      ai_messages,
      followers,
      profiles,
      user_interests,
      user_links,
      interests,
      users,
      subcategories,
      links
    RESTART IDENTITY CASCADE;
  `);
  console.log('  Database cleared\n');

  // STEP 2: Create categories
  console.log('Step 2: Creating categories...');
  const categoryMap = new Map();

  for (const cat of CATEGORIES) {
    const created = await prisma.subcategory.create({
      data: { name: cat.name, markedProfane: false },
    });
    categoryMap.set(cat.name, created);
  }

  // Create profane categories
  for (const cat of PROFANE_CATEGORIES) {
    const created = await prisma.subcategory.create({
      data: { name: cat.name, markedProfane: true },
    });
    categoryMap.set(cat.name, created);
  }
  console.log(`Created ${categoryMap.size} categories (${PROFANE_CATEGORIES.length} profane)\n`);

  // STEP 3: Create interests
  console.log('Step 3: Creating interests...');
  const interestMap = new Map();
  let interestCount = 0;
  let profaneInterestCount = 0;

  // Normal interests
  for (const cat of CATEGORIES) {
    const category = categoryMap.get(cat.name);
    for (const interestName of cat.interests) {
      const created = await prisma.interest.create({
        data: {
          subcategoryId: category.id,
          interestString: interestName,
          markedProfane: false,
        },
      });
      interestMap.set(interestName, created);
      interestCount++;
    }
  }

  // Profane interests in profane categories
  for (const cat of PROFANE_CATEGORIES) {
    const category = categoryMap.get(cat.name);
    for (const interestName of cat.interests) {
      const created = await prisma.interest.create({
        data: {
          subcategoryId: category.id,
          interestString: interestName,
          markedProfane: true,
        },
      });
      interestMap.set(interestName, created);
      interestCount++;
      profaneInterestCount++;
    }
  }

  // Profane interests in normal categories
  for (const item of PROFANE_INTERESTS) {
    const category = categoryMap.get(item.category);
    if (category) {
      const created = await prisma.interest.create({
        data: {
          subcategoryId: category.id,
          interestString: item.interest,
          markedProfane: true,
        },
      });
      interestMap.set(item.interest, created);
      interestCount++;
      profaneInterestCount++;
    }
  }
  console.log(`Created ${interestCount} interests (${profaneInterestCount} profane)\n`);

  // STEP 4: Create link types
  console.log('Step 4: Creating link types...');
  const linkTypeMap = new Map();
  
  for (const [_, links] of Object.entries(USER_LINKS)) {
    for (const link of links) {
      const key = `${link.type}:${link.url}`;
      if (!linkTypeMap.has(key)) {
        const created = await prisma.link.create({
          data: { linkType: link.type, url: link.url },
        });
        linkTypeMap.set(key, created);
      }
    }
  }
  console.log(`Created ${linkTypeMap.size} links\n`);

  // STEP 5: Create moderator
  console.log('Step 5: Creating moderator...');
  const modClerkUser = await createClerkUser(
    MODERATOR.email,
    MODERATOR.password,
    MODERATOR.username,
    MODERATOR.firstName,
    MODERATOR.lastName
  );

  // Upsert to handle webhook race condition
  const moderator = await prisma.user.upsert({
    where: { username: MODERATOR.username },
    update: {
      clerkId: modClerkUser?.id || 'mod_placeholder',
      email: MODERATOR.email,
      role: 'MODERATOR',
    },
    create: {
      clerkId: modClerkUser?.id || 'mod_placeholder',
      username: MODERATOR.username,
      email: MODERATOR.email,
      role: 'MODERATOR',
    },
  });

  await prisma.profile.upsert({
    where: { userId: moderator.id },
    update: {
      firstName: MODERATOR.firstName,
      lastName: MODERATOR.lastName,
      bio: MODERATOR.bio,
    },
    create: {
      userId: moderator.id,
      firstName: MODERATOR.firstName,
      lastName: MODERATOR.lastName,
      bio: MODERATOR.bio,
    },
  });

  console.log('Step 5.1: Creating admin...');
  const adminClerkUser = await createClerkUser(
    ADMIN.email,
    ADMIN.password,
    ADMIN.username,
    ADMIN.firstName,
    ADMIN.lastName
  );

  const admin = await prisma.user.upsert({
    where: { username: ADMIN.username },
    update: {
      clerkId: adminClerkUser?.id || 'admin_placeholder',
      email: ADMIN.email,
      role: 'ADMIN',
    },
    create: {
      clerkId: adminClerkUser?.id || 'admin_placeholder',
      username: ADMIN.username,
      email: ADMIN.email,
      role: 'ADMIN',
    },
  });

  await prisma.profile.upsert({
    where: { userId: admin.id },
    update: {
      firstName: ADMIN.firstName,
      lastName: ADMIN.lastName,
      bio: ADMIN.bio,
    },
    create: {
      userId: admin.id,
      firstName: ADMIN.firstName,
      lastName: ADMIN.lastName,
      bio: ADMIN.bio,
    },
  });

  // STEP 6: Create users
  console.log('Step 6: Creating users...');
  const userMap = new Map();
  const flaggedUserIds = [];

  for (const userData of USERS) {
    // Create Clerk user
    const clerkUser = await createClerkUser(
      userData.email,
      CONFIG.defaultPassword,
      userData.username,
      userData.firstName,
      userData.lastName
    );

    // Create database user (upsert to handle webhook race condition)
    const user = await prisma.user.upsert({
      where: { username: userData.username },
      update: {
        clerkId: clerkUser?.id || `demo_${userData.username}`,
        email: userData.email,
      },
      create: {
        clerkId: clerkUser?.id || `demo_${userData.username}`,
        username: userData.username,
        email: userData.email,
        role: 'USER',
      },
    });

    // Create profile (upsert to handle race condition)
    await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        firstName: userData.firstName,
        lastName: userData.lastName,
        bio: userData.bio,
        birthday: new Date(userData.birthday),
        openToConnections: userData.openToConnections,
      },
      create: {
        userId: user.id,
        firstName: userData.firstName,
        lastName: userData.lastName,
        bio: userData.bio,
        birthday: new Date(userData.birthday),
        openToConnections: userData.openToConnections,
      },
    });

    // Assign interests (skip if already exists)
    for (const interestName of userData.interests) {
      const interest = interestMap.get(interestName);
      if (interest) {
        try {
          await prisma.userInterest.create({
            data: {
              userId: user.id,
              interestId: interest.id,
            },
          });
        } catch {
          // Skip if already exists
        }
      }
    }

    // Assign links (skip if already exists)
    if (USER_LINKS[userData.username]) {
      for (const link of USER_LINKS[userData.username]) {
        const key = `${link.type}:${link.url}`;
        const linkRecord = linkTypeMap.get(key);
        if (linkRecord) {
          try {
            await prisma.userLink.create({
              data: {
                userId: user.id,
                linkId: linkRecord.id,
              },
            });
          } catch {
            // Skip if already exists
          }
        }
      }
    }

    userMap.set(userData.username, user);

    // Track flagged users
    if (userData.flagged) {
      flaggedUserIds.push({ userId: user.id, numOffences: userData.numOffences });
    }

  }
  console.log(`Created ${USERS.length} users\n`);

  // STEP 7: Create flagged users
  console.log('Step 7: Creating flagged users...');
  for (const flagged of flaggedUserIds) {
    await prisma.flaggedUser.create({
      data: {
        userId: flagged.userId,
        numOffences: flagged.numOffences,
      },
    });
  }
  console.log(`Flagged ${flaggedUserIds.length} users\n`);

  // STEP 8: Create follow relationships (based on shared interests)
  console.log('Step 8: Creating follow relationships...');
  let followCount = 0;

  // Define meaningful follow relationships
  const followRelationships = [
    // Tech people follow each other
    ['tech_sarah', 'coder_raj'],
    ['tech_sarah', 'alex_pixel'],
    ['coder_raj', 'tech_sarah'],
    ['coder_raj', 'gamer_jake'],
    ['alex_pixel', 'tech_sarah'],
    ['alex_pixel', 'photo_lily'],
    
    // Gamers follow each other
    ['gamer_jake', 'tech_sarah'],
    ['gamer_jake', 'coder_raj'],
    ['gamer_jake', 'anime_ken'],
    ['anime_ken', 'gamer_jake'],
    
    // Music people follow each other
    ['marcus_beats', 'jazz_olivia'],
    ['jazz_olivia', 'marcus_beats'],
    
    // Fitness/outdoor people follow each other
    ['fitness_emma', 'climber_sam'],
    ['fitness_emma', 'yoga_grace'],
    ['climber_sam', 'fitness_emma'],
    ['climber_sam', 'hoops_tyler'],
    ['yoga_grace', 'fitness_emma'],
    ['hoops_tyler', 'climber_sam'],
    ['hoops_tyler', 'fitness_emma'],
    
    // Travel/food/photography people follow each other
    ['wanderlust_mia', 'photo_lily'],
    ['wanderlust_mia', 'chef_david'],
    ['photo_lily', 'wanderlust_mia'],
    ['photo_lily', 'alex_pixel'],
    ['chef_david', 'wanderlust_mia'],
    
    // Book/media people follow each other
    ['bookworm_nina', 'jazz_olivia'],
    ['bookworm_nina', 'anime_ken'],
    
    // Cross-interest follows
    ['tech_sarah', 'marcus_beats'],
    ['alex_pixel', 'anime_ken'],
    ['fitness_emma', 'chef_david'],
    ['yoga_grace', 'bookworm_nina'],
  ];

  for (const [followerUsername, followeeUsername] of followRelationships) {
    const follower = userMap.get(followerUsername);
    const followee = userMap.get(followeeUsername);
    if (follower && followee) {
      try {
        await prisma.follower.create({
          data: {
            followerId: follower.id,
            followeeId: followee.id,
          },
        });
        followCount++;
      } catch {
        // Skip if already exists
      }
    }
  }
  console.log(`Created ${followCount} follow relationships\n`);

  // SUMMARY
  const stats = {
    categories: await prisma.subcategory.count(),
    profaneCategories: await prisma.subcategory.count({ where: { markedProfane: true } }),
    interests: await prisma.interest.count(),
    profaneInterests: await prisma.interest.count({ where: { markedProfane: true } }),
    users: await prisma.user.count(),
    moderators: await prisma.user.count({ where: { role: 'MODERATOR' } }),
    admins: await prisma.user.count({ where: { role: 'ADMIN' } }),
    profiles: await prisma.profile.count(),
    follows: await prisma.follower.count(),
    userInterests: await prisma.userInterest.count(),
    flaggedUsers: await prisma.flaggedUser.count(),
    links: await prisma.link.count(),
  };

  console.log('Seed complete');
  console.log('_____________________________________________')
  console.log(`Moderator: ${MODERATOR.email}`);
  console.log(`Password:  ${MODERATOR.password}`);
  console.log('_____________________________________________')
  console.log(`Admin:     ${ADMIN.email}`);
  console.log(`Password:  ${ADMIN.password}`);
  console.log('_____________________________________________')
  console.log(`Users (aka regular users):     [something]@demo.orbit.dev. Sample email:`, USERS[0].email);
  console.log(`Password (for all users):  ${CONFIG.defaultPassword}`);
  console.log('_____________________________________________')
  console.log(`Backup Codes (for all users): ${CONFIG.backupCodes.join(', ')}`);
}

main()
  .catch((e) => {
    console.error('\nSeed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
