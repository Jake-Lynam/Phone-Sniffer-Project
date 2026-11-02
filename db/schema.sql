DROP TABLE IF EXISTS reviews, favourites, offers, retailers, phones, brands, users;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name  VARCHAR(100) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE brands (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE phones (
  id            SERIAL PRIMARY KEY,
  brand_id      INT NOT NULL REFERENCES brands(id),
  model         VARCHAR(150) NOT NULL,
  release_year  INT,
  os            VARCHAR(20),
  screen_in     NUMERIC(3,1),
  ram_gb        INT,
  storage_gb    INT,
  battery_mah   INT,
  camera_mp     INT,
  chipset       VARCHAR(100),
  image_url     TEXT,
  quality_score INT CHECK (quality_score BETWEEN 0 AND 100)
);

CREATE TABLE retailers (
  id      SERIAL PRIMARY KEY,
  name    VARCHAR(100) UNIQUE NOT NULL,
  website TEXT
);

CREATE TABLE offers (
  id          SERIAL PRIMARY KEY,
  phone_id    INT NOT NULL REFERENCES phones(id) ON DELETE CASCADE,
  retailer_id INT NOT NULL REFERENCES retailers(id) ON DELETE CASCADE,
  price_eur   NUMERIC(8,2) NOT NULL CHECK (price_eur > 0),
  url         TEXT NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE favourites (
  user_id  INT REFERENCES users(id) ON DELETE CASCADE,
  phone_id INT REFERENCES phones(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, phone_id)
);

CREATE TABLE reviews (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  phone_id   INT NOT NULL REFERENCES phones(id) ON DELETE CASCADE,
  rating     INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body       TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, phone_id)
);