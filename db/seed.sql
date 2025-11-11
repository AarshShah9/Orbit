TRUNCATE TABLE
  followers,
  profiles,
  interests,
  users,
  subcategories,
  links
RESTART IDENTITY;

INSERT INTO subcategories (name) VALUES
  ('Music'),
  ('Tech and Startups'),
  ('Hobbies & Games'),
  ('Career & Networking');

INSERT INTO interests (subcategory_id, interest_string) VALUES
  ((SELECT id FROM subcategories WHERE name = 'Music'), 'EDM'),
  ((SELECT id FROM subcategories WHERE name = 'Music'), 'Indie'),
  ((SELECT id FROM subcategories WHERE name = 'Music'), 'Lo-fi'),
  ((SELECT id FROM subcategories WHERE name = 'Tech and Startups'), 'Hackathons'),
  ((SELECT id FROM subcategories WHERE name = 'Tech and Startups'), 'Startups'),
  ((SELECT id FROM subcategories WHERE name = 'Tech and Startups'), 'AI/ML'),
  ((SELECT id FROM subcategories WHERE name = 'Hobbies & Games'), 'Board games'),
  ((SELECT id FROM subcategories WHERE name = 'Hobbies & Games'), 'League of Legends'),
  ((SELECT id FROM subcategories WHERE name = 'Hobbies & Games'), 'F1'),
  ((SELECT id FROM subcategories WHERE name = 'Career & Networking'), 'Tech conferences'),
  ((SELECT id FROM subcategories WHERE name = 'Career & Networking'), 'Coffee chats'),
  ((SELECT id FROM subcategories WHERE name = 'Career & Networking'), 'Design meetups');

INSERT INTO links (link_type, url) VALUES
  ('X/Twitter', 'https://x.com/aaravsharma'),
  ('Portfolio Website', 'https://aaravsharma.dev'),
  ('Instagram', 'https://instagram.com/linak.design'),
  ('Portfolio Website', 'https://orbitapp.live/demo');

INSERT INTO users (username, email, interests, links) VALUES
(
  'aarav',
  'aarav.sharma@gmail.com',
  ARRAY[
    (SELECT id FROM interests WHERE interest_string = 'Hackathons'),
    (SELECT id FROM interests WHERE interest_string = 'EDM'),
    (SELECT id FROM interests WHERE interest_string = 'AI/ML')
  ],
  ARRAY[
    (SELECT id FROM links WHERE url = 'https://x.com/aaravsharma'),
    (SELECT id FROM links WHERE url = 'https://aaravsharma.dev')
  ]
),
(
  'lina',
  'lina.khan98@gmail.com',
  ARRAY[
    (SELECT id FROM interests WHERE interest_string = 'Tech conferences'),
    (SELECT id FROM interests WHERE interest_string = 'Coffee chats'),
    (SELECT id FROM interests WHERE interest_string = 'Design meetups')
  ],
  ARRAY[
    (SELECT id FROM links WHERE url = 'https://instagram.com/linak.design')
  ]
),
(
  'orbit_demo',
  'demo@orbitapp.live',
  ARRAY[
    (SELECT id FROM interests WHERE interest_string = 'F1'),
    (SELECT id FROM interests WHERE interest_string = 'Indie'),
    (SELECT id FROM interests WHERE interest_string = 'Board games')
  ],
  ARRAY[
    (SELECT id FROM links WHERE url = 'https://orbitapp.live/demo')
  ]
);

INSERT INTO profiles (
  user_id,
  first_name,
  last_name,
  birthday,
  bio,
  profile_image_banner_url,
  profile_photo_url
) VALUES
(
  (SELECT id FROM users WHERE username = 'aarav'),
  'Aarav',
  'Sharma',
  '2002-05-15',
  'Student who likes hackathons, AI and meeting people at events.',
  'https://cdn.orbitapp.live/banners/aarav-campus.jpg',
  'https://cdn.orbitapp.live/avatars/aarav-profile.jpg'
),
(
  (SELECT id FROM users WHERE username = 'lina'),
  'Lina',
  'Khan',
  '1999-08-09',
  'Regular at tech conferences who enjoys design meetups and good conversations.',
  'https://cdn.orbitapp.live/banners/lina-conference.jpg',
  'https://cdn.orbitapp.live/avatars/lina-profile.png'
),
(
  (SELECT id FROM users WHERE username = 'orbit_demo'),
  'Orbit',
  'Demo',
  NULL,
  'Demo account for trying Orbit features during presentations.',
  'https://cdn.orbitapp.live/banners/orbit-demo-event.jpg',
  'https://cdn.orbitapp.live/avatars/orbit-demo.png'
);

INSERT INTO followers (follower_id, followee_id) VALUES
(
  (SELECT id FROM users WHERE username = 'aarav'),
  (SELECT id FROM users WHERE username = 'lina')
),
(
  (SELECT id FROM users WHERE username = 'lina'),
  (SELECT id FROM users WHERE username = 'aarav')
),
(
  (SELECT id FROM users WHERE username = 'aarav'),
  (SELECT id FROM users WHERE username = 'orbit_demo')
);

