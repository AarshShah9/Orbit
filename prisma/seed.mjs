import { PrismaClient, LinkType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Match: TRUNCATE ... RESTART IDENTITY;
  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE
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

  // Subcategories
  const music = await prisma.subcategory.create({ data: { name: 'Music' } });
  const techAndStartups = await prisma.subcategory.create({
    data: { name: 'Tech and Startups' },
  });
  const hobbiesAndGames = await prisma.subcategory.create({
    data: { name: 'Hobbies & Games' },
  });
  const careerAndNetworking = await prisma.subcategory.create({
    data: { name: 'Career & Networking' },
  });

  // Interests
  const edm = await prisma.interest.create({
    data: { subcategoryId: music.id, interestString: 'EDM' },
  });
  const indie = await prisma.interest.create({
    data: { subcategoryId: music.id, interestString: 'Indie' },
  });
  const lofi = await prisma.interest.create({
    data: { subcategoryId: music.id, interestString: 'Lo-fi' },
  });

  const hackathons = await prisma.interest.create({
    data: { subcategoryId: techAndStartups.id, interestString: 'Hackathons' },
  });
  const startups = await prisma.interest.create({
    data: { subcategoryId: techAndStartups.id, interestString: 'Startups' },
  });
  const aiml = await prisma.interest.create({
    data: { subcategoryId: techAndStartups.id, interestString: 'AI/ML' },
  });

  const boardGames = await prisma.interest.create({
    data: { subcategoryId: hobbiesAndGames.id, interestString: 'Board games' },
  });
  const league = await prisma.interest.create({
    data: {
      subcategoryId: hobbiesAndGames.id,
      interestString: 'League of Legends',
    },
  });
  const f1 = await prisma.interest.create({
    data: { subcategoryId: hobbiesAndGames.id, interestString: 'F1' },
  });

  const techConfs = await prisma.interest.create({
    data: {
      subcategoryId: careerAndNetworking.id,
      interestString: 'Tech conferences',
    },
  });
  const coffeeChats = await prisma.interest.create({
    data: {
      subcategoryId: careerAndNetworking.id,
      interestString: 'Coffee chats',
    },
  });
  const designMeetups = await prisma.interest.create({
    data: {
      subcategoryId: careerAndNetworking.id,
      interestString: 'Design meetups',
    },
  });

  // Links
  const aaravTwitter = await prisma.link.create({
    data: {
      linkType: LinkType.X_TWITTER,
      url: 'https://x.com/aaravsharma',
    },
  });

  const aaravPortfolio = await prisma.link.create({
    data: {
      linkType: LinkType.PORTFOLIO_WEBSITE,
      url: 'https://aaravsharma.dev',
    },
  });

  const linaInstagram = await prisma.link.create({
    data: {
      linkType: LinkType.INSTAGRAM,
      url: 'https://instagram.com/linak.design',
    },
  });

  const orbitDemoLink = await prisma.link.create({
    data: {
      linkType: LinkType.PORTFOLIO_WEBSITE,
      url: 'https://orbitapp.live/demo',
    },
  });

  // Users (with interests + links via join tables)
  const aarav = await prisma.user.create({
    data: {
      clerkId: 'user_seed_aarav_2024',
      username: 'aarav',
      email: 'aarav.sharma@gmail.com',
      userInterests: {
        create: [
          { interestId: hackathons.id },
          { interestId: edm.id },
          { interestId: aiml.id },
        ],
      },
      userLinks: {
        create: [
          { linkId: aaravTwitter.id },
          { linkId: aaravPortfolio.id },
        ],
      },
    },
  });

  const lina = await prisma.user.create({
    data: {
      clerkId: 'user_seed_lina_2024',
      username: 'lina',
      email: 'lina.khan98@gmail.com',
      userInterests: {
        create: [
          { interestId: techConfs.id },
          { interestId: coffeeChats.id },
          { interestId: designMeetups.id },
        ],
      },
      userLinks: {
        create: [{ linkId: linaInstagram.id }],
      },
    },
  });

  const orbitDemo = await prisma.user.create({
    data: {
      clerkId: 'user_seed_orbit_demo_2024',
      username: 'orbit_demo',
      email: 'demo@orbitapp.live',
      userInterests: {
        create: [
          { interestId: f1.id },
          { interestId: indie.id },
          { interestId: boardGames.id },
        ],
      },
      userLinks: {
        create: [{ linkId: orbitDemoLink.id }],
      },
    },
  });

  // Profiles
  await prisma.profile.create({
    data: {
      userId: aarav.id,
      firstName: 'Aarav',
      lastName: 'Sharma',
      birthday: new Date('2002-05-15'),
      bio: 'Student who likes hackathons, AI and meeting people at events.',
      profileImageBannerUrl: 'https://cdn.orbitapp.live/banners/aarav-campus.jpg',
      profilePhotoUrl: 'https://cdn.orbitapp.live/avatars/aarav-profile.jpg',
    },
  });

  await prisma.profile.create({
    data: {
      userId: lina.id,
      firstName: 'Lina',
      lastName: 'Khan',
      birthday: new Date('1999-08-09'),
      bio: 'Regular at tech conferences who enjoys design meetups and good conversations.',
      profileImageBannerUrl: 'https://cdn.orbitapp.live/banners/lina-conference.jpg',
      profilePhotoUrl: 'https://cdn.orbitapp.live/avatars/lina-profile.png',
    },
  });

  await prisma.profile.create({
    data: {
      userId: orbitDemo.id,
      firstName: 'Orbit',
      lastName: 'Demo',
      birthday: null,
      bio: 'Demo account for trying Orbit features during presentations.',
      profileImageBannerUrl:
        'https://cdn.orbitapp.live/banners/orbit-demo-event.jpg',
      profilePhotoUrl: 'https://cdn.orbitapp.live/avatars/orbit-demo.png',
    },
  });

  // Followers
  await prisma.follower.create({
    data: {
      followerId: aarav.id,
      followeeId: lina.id,
    },
  });

  await prisma.follower.create({
    data: {
      followerId: lina.id,
      followeeId: aarav.id,
    },
  });

  await prisma.follower.create({
    data: {
      followerId: aarav.id,
      followeeId: orbitDemo.id,
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
