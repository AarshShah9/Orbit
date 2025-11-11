CREATE TYPE link_type_enum AS ENUM (
  'X/Twitter',
  'Twitch',
  'Instagram',
  'Facebook',
  'Portfolio Website'
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  interests INTEGER[] NOT NULL DEFAULT '{}',
  links INTEGER[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE subcategories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  birthday DATE,
  bio TEXT,
  profile_image_banner_url TEXT,
  profile_photo_url TEXT
);

CREATE TABLE interests (
  id SERIAL PRIMARY KEY,
  subcategory_id INTEGER NOT NULL REFERENCES subcategories(id) ON DELETE CASCADE,
  interest_string VARCHAR(255) NOT NULL
);

CREATE INDEX interests_subcategory_id_idx ON interests(subcategory_id);

CREATE TABLE links (
  id SERIAL PRIMARY KEY,
  link_type link_type_enum NOT NULL,
  url TEXT NOT NULL
);

CREATE TABLE followers (
  follower_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  followee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  PRIMARY KEY (follower_id, followee_id)
);

CREATE INDEX followers_follower_id_idx ON followers(follower_id);
CREATE INDEX followers_followee_id_idx ON followers(followee_id);

