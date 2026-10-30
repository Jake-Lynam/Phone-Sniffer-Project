-- =============================================================
-- seed.sql : sample data for the Phone Sniffer database
-- Run AFTER schema.sql. Safe to re-run: it wipes and refills.
--
-- NOTE: prices, specs and quality scores are placeholder values
-- for development. Check them against the retailers and swap the
-- retailer homepage URLs for real product links before submission.
-- =============================================================

-- Clear every table and reset id counters so ids below are predictable
TRUNCATE reviews, favourites, offers, retailers, phones, brands, users
  RESTART IDENTITY CASCADE;

-- -------------------------------------------------------------
-- BRANDS
-- -------------------------------------------------------------
INSERT INTO brands (name) VALUES
  ('Apple'),      -- 1
  ('Samsung'),    -- 2
  ('Google'),     -- 3
  ('OnePlus'),    -- 4
  ('Xiaomi'),     -- 5
  ('Motorola'),   -- 6
  ('Nothing');    -- 7

-- -------------------------------------------------------------
-- RETAILERS (Irish stores the site links out to)
-- -------------------------------------------------------------
INSERT INTO retailers (name, website) VALUES
  ('Harvey Norman', 'https://www.harveynorman.ie'),  -- 1
  ('Currys',        'https://www.currys.ie'),        -- 2
  ('Power City',    'https://www.powercity.ie'),     -- 3
  ('Three',         'https://www.three.ie'),         -- 4
  ('Vodafone',      'https://www.vodafone.ie');      -- 5

-- -------------------------------------------------------------
-- PHONES
-- quality_score is 0-100; value score is calculated in queries
-- (quality_score / cheapest offer price), not stored.
-- -------------------------------------------------------------
INSERT INTO phones
  (brand_id, model, release_year, os, screen_in, ram_gb, storage_gb,
   battery_mah, camera_mp, chipset, image_url, quality_score)
VALUES
  (1, 'iPhone 16 Pro Max',  2024, 'iOS',     6.9, 8,  256, 4685, 48,  'A18 Pro',            'images/iphone-16-pro-max.jpg', 95), -- 1
  (1, 'iPhone 16 Pro',      2024, 'iOS',     6.3, 8,  128, 3582, 48,  'A18 Pro',            'images/iphone-16-pro.jpg',     93), -- 2
  (1, 'iPhone 16',          2024, 'iOS',     6.1, 8,  128, 3561, 48,  'A18',                'images/iphone-16.jpg',         86), -- 3
  (1, 'iPhone 15',          2023, 'iOS',     6.1, 6,  128, 3349, 48,  'A16 Bionic',         'images/iphone-15.jpg',         80), -- 4
  (2, 'Galaxy S25 Ultra',   2025, 'Android', 6.9, 12, 256, 5000, 200, 'Snapdragon 8 Elite', 'images/galaxy-s25-ultra.jpg',  95), -- 5
  (2, 'Galaxy S25',         2025, 'Android', 6.2, 12, 128, 4000, 50,  'Snapdragon 8 Elite', 'images/galaxy-s25.jpg',        88), -- 6
  (2, 'Galaxy S24 FE',      2024, 'Android', 6.7, 8,  128, 4700, 50,  'Exynos 2400e',       'images/galaxy-s24-fe.jpg',     79), -- 7
  (2, 'Galaxy A56',         2025, 'Android', 6.7, 8,  128, 5000, 50,  'Exynos 1580',        'images/galaxy-a56.jpg',        72), -- 8
  (2, 'Galaxy A16',         2024, 'Android', 6.7, 4,  128, 5000, 50,  'Exynos 1330',        'images/galaxy-a16.jpg',        58), -- 9
  (3, 'Pixel 9 Pro',        2024, 'Android', 6.3, 16, 128, 4700, 50,  'Tensor G4',          'images/pixel-9-pro.jpg',       92), -- 10
  (3, 'Pixel 9',            2024, 'Android', 6.3, 12, 128, 4700, 50,  'Tensor G4',          'images/pixel-9.jpg',           85), -- 11
  (3, 'Pixel 9a',           2025, 'Android', 6.3, 8,  128, 5100, 48,  'Tensor G4',          'images/pixel-9a.jpg',          78), -- 12
  (4, 'OnePlus 13',         2025, 'Android', 6.8, 12, 256, 6000, 50,  'Snapdragon 8 Elite', 'images/oneplus-13.jpg',        90), -- 13
  (4, 'OnePlus Nord 4',     2024, 'Android', 6.7, 12, 256, 5500, 50,  'Snapdragon 7+ Gen 3','images/oneplus-nord-4.jpg',    74), -- 14
  (5, 'Xiaomi 14T Pro',     2024, 'Android', 6.7, 12, 512, 5000, 50,  'Dimensity 9300+',    'images/xiaomi-14t-pro.jpg',    83), -- 15
  (5, 'Redmi Note 14 Pro',  2025, 'Android', 6.7, 8,  256, 5110, 200, 'Dimensity 7300',     'images/redmi-note-14-pro.jpg', 68), -- 16
  (6, 'Edge 50 Pro',        2024, 'Android', 6.7, 12, 512, 4500, 50,  'Snapdragon 7 Gen 3', 'images/moto-edge-50-pro.jpg',  71), -- 17
  (6, 'Moto G85',           2024, 'Android', 6.7, 8,  256, 5000, 50,  'Snapdragon 6s Gen 3','images/moto-g85.jpg',          60), -- 18
  (7, 'Phone (3a)',         2025, 'Android', 6.8, 8,  128, 5000, 50,  'Snapdragon 7s Gen 3','images/nothing-phone-3a.jpg',  70), -- 19
  (7, 'Phone (2a)',         2024, 'Android', 6.7, 8,  128, 5000, 50,  'Dimensity 7200 Pro', 'images/nothing-phone-2a.jpg',  64); -- 20

-- -------------------------------------------------------------
-- OFFERS (each phone at 2-3 retailers)
-- retailer ids: 1 Harvey Norman, 2 Currys, 3 Power City, 4 Three, 5 Vodafone
-- -------------------------------------------------------------
INSERT INTO offers (phone_id, retailer_id, price_eur, url) VALUES
  -- iPhone 16 Pro Max
  (1, 1, 1499.00, 'https://www.harveynorman.ie'),
  (1, 2, 1469.00, 'https://www.currys.ie'),
  (1, 4, 1519.00, 'https://www.three.ie'),
  -- iPhone 16 Pro
  (2, 1, 1229.00, 'https://www.harveynorman.ie'),
  (2, 2, 1199.00, 'https://www.currys.ie'),
  (2, 5, 1249.00, 'https://www.vodafone.ie'),
  -- iPhone 16
  (3, 1,  979.00, 'https://www.harveynorman.ie'),
  (3, 2,  949.00, 'https://www.currys.ie'),
  (3, 4,  989.00, 'https://www.three.ie'),
  -- iPhone 15
  (4, 2,  749.00, 'https://www.currys.ie'),
  (4, 3,  729.00, 'https://www.powercity.ie'),
  -- Galaxy S25 Ultra
  (5, 1, 1449.00, 'https://www.harveynorman.ie'),
  (5, 2, 1399.00, 'https://www.currys.ie'),
  (5, 5, 1469.00, 'https://www.vodafone.ie'),
  -- Galaxy S25
  (6, 2,  899.00, 'https://www.currys.ie'),
  (6, 3,  879.00, 'https://www.powercity.ie'),
  (6, 4,  919.00, 'https://www.three.ie'),
  -- Galaxy S24 FE
  (7, 2,  649.00, 'https://www.currys.ie'),
  (7, 3,  619.00, 'https://www.powercity.ie'),
  -- Galaxy A56
  (8, 2,  479.00, 'https://www.currys.ie'),
  (8, 3,  459.00, 'https://www.powercity.ie'),
  (8, 5,  489.00, 'https://www.vodafone.ie'),
  -- Galaxy A16
  (9, 2,  199.00, 'https://www.currys.ie'),
  (9, 3,  189.00, 'https://www.powercity.ie'),
  -- Pixel 9 Pro
  (10, 1, 1099.00, 'https://www.harveynorman.ie'),
  (10, 2, 1079.00, 'https://www.currys.ie'),
  -- Pixel 9
  (11, 2,  899.00, 'https://www.currys.ie'),
  (11, 4,  929.00, 'https://www.three.ie'),
  -- Pixel 9a
  (12, 2,  549.00, 'https://www.currys.ie'),
  (12, 3,  529.00, 'https://www.powercity.ie'),
  -- OnePlus 13
  (13, 2,  999.00, 'https://www.currys.ie'),
  (13, 3,  979.00, 'https://www.powercity.ie'),
  -- OnePlus Nord 4
  (14, 2,  449.00, 'https://www.currys.ie'),
  (14, 3,  429.00, 'https://www.powercity.ie'),
  -- Xiaomi 14T Pro
  (15, 1,  799.00, 'https://www.harveynorman.ie'),
  (15, 3,  769.00, 'https://www.powercity.ie'),
  -- Redmi Note 14 Pro
  (16, 2,  379.00, 'https://www.currys.ie'),
  (16, 3,  349.00, 'https://www.powercity.ie'),
  -- Edge 50 Pro
  (17, 1,  549.00, 'https://www.harveynorman.ie'),
  (17, 2,  529.00, 'https://www.currys.ie'),
  -- Moto G85
  (18, 2,  299.00, 'https://www.currys.ie'),
  (18, 3,  279.00, 'https://www.powercity.ie'),
  -- Nothing Phone (3a)
  (19, 2,  379.00, 'https://www.currys.ie'),
  (19, 3,  369.00, 'https://www.powercity.ie'),
  -- Nothing Phone (2a)
  (20, 2,  329.00, 'https://www.currys.ie'),
  (20, 3,  299.00, 'https://www.powercity.ie');

-- -------------------------------------------------------------
-- USERS (test accounts only)
-- All three passwords are:  Password123!
-- These are real bcrypt hashes (cost 10), so the login route can
-- be tested with these accounts. Never store plain-text passwords.
-- -------------------------------------------------------------
INSERT INTO users (email, password_hash, display_name) VALUES
  ('alice@example.com', '$2b$10$Hp9xyMecqYjWlobLv8JL5.1OwR1m7jyyoGoT0C4ZHN49i8/4t4EiG', 'Alice'),  -- 1
  ('bob@example.com',   '$2b$10$BOnvafWlurfN4rEv5Xus.eEs9bmBKmVIUMJm8lYMwpcVWkZBcQvGO', 'Bob'),    -- 2
  ('ciara@example.com', '$2b$10$xhKJGGNp.4k0a/zOZy02gO/dtGV8I0ZPse2QSM27TYndGZMVOjI42', 'Ciara');  -- 3

-- -------------------------------------------------------------
-- FAVOURITES ("My Favourites" personal area)
-- -------------------------------------------------------------
INSERT INTO favourites (user_id, phone_id) VALUES
  (1, 2),   -- Alice: iPhone 16 Pro
  (1, 10),  -- Alice: Pixel 9 Pro
  (1, 13),  -- Alice: OnePlus 13
  (2, 5),   -- Bob: Galaxy S25 Ultra
  (2, 8),   -- Bob: Galaxy A56
  (3, 12),  -- Ciara: Pixel 9a
  (3, 19);  -- Ciara: Nothing Phone (3a)

-- -------------------------------------------------------------
-- REVIEWS (rating 1-5, one review per user per phone)
-- -------------------------------------------------------------
INSERT INTO reviews (user_id, phone_id, rating, body) VALUES
  (1, 2,  5, 'Brilliant camera and the battery easily lasts a full day.'),
  (1, 10, 4, 'Great photos and clean software. Gets a bit warm when gaming.'),
  (2, 5,  5, 'Huge screen, the zoom camera is unreal. Pricey though.'),
  (2, 8,  4, 'Solid mid-ranger for the money, no complaints so far.'),
  (2, 9,  2, 'Cheap, but noticeably slow when switching between apps.'),
  (3, 12, 5, 'Best value phone I have owned. Camera punches way above its price.'),
  (3, 19, 4, 'Looks class and the battery is strong. Camera is just okay.'),
  (3, 3,  3, 'Nice phone but hard to justify the price over last year''s model.');