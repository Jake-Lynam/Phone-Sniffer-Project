// SQL shared by the phones and favourites routes, so both send phones in the same shape.

// One row per phone with its brand name, cheapest offer and average review rating.
// NUMERIC columns are cast to float so they arrive in JavaScript as numbers, not strings.
const PHONE_SUMMARY_SQL = `
  SELECT
    p.id,
    b.name AS brand,
    p.model,
    p.release_year,
    p.os,
    p.screen_in::float AS screen_in,
    p.ram_gb,
    p.storage_gb,
    p.battery_mah,
    p.camera_mp,
    p.chipset,
    p.image_url,
    p.quality_score,
    (SELECT MIN(o.price_eur)::float FROM offers o WHERE o.phone_id = p.id) AS lowest_price,
    (SELECT ROUND(AVG(r.rating), 1)::float FROM reviews r WHERE r.phone_id = p.id) AS avg_rating,
    (SELECT COUNT(*)::int FROM reviews r WHERE r.phone_id = p.id) AS review_count
  FROM phones p
  JOIN brands b ON b.id = p.brand_id
`;

module.exports = { PHONE_SUMMARY_SQL };
