// PUBLIC AREA: searching and viewing phones (connected in server.js at /api/phones).
// None of these routes need a login, so anyone can browse and search.
const express = require("express");
const pool = require("../db/pool");
const { PHONE_SUMMARY_SQL } = require("../db/phoneQueries");

const router = express.Router();

// The only ways the results can be sorted. The user picks a key, never raw SQL,
// so the ORDER BY can't be used for SQL injection.
const SORT_OPTIONS = {
  score: "quality_score DESC, id",
  price_asc: "lowest_price ASC NULLS LAST, id",
  price_desc: "lowest_price DESC NULLS LAST, id",
  newest: "release_year DESC, quality_score DESC, id",
  name: "brand, model",
};

// Turns a query-string value into a positive number, or null if it isn't one.
function parsePositiveNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

// ---------- SEARCH: GET /api/phones ----------
// Optional filters in the query string, e.g.
//   /api/phones?q=pixel&brand=Google&os=Android&maxPrice=900&minRam=8&minStorage=128&sort=price_asc
router.get("/", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const brand = typeof req.query.brand === "string" ? req.query.brand.trim() : "";
  const os = typeof req.query.os === "string" ? req.query.os.trim() : "";
  const maxPrice = parsePositiveNumber(req.query.maxPrice);
  const minRam = parsePositiveNumber(req.query.minRam);
  const minStorage = parsePositiveNumber(req.query.minStorage);
  const orderBy = SORT_OPTIONS[req.query.sort] || SORT_OPTIONS.score;

  // Each filter adds a condition with a $n placeholder; the values go in `params`.
  const conditions = [];
  const params = [];
  const addCondition = (sql, value) => {
    params.push(value);
    conditions.push(sql.replace("?", `$${params.length}`));
  };

  if (q) addCondition("(brand || ' ' || model) ILIKE ?", `%${q}%`);
  if (brand) addCondition("brand ILIKE ?", brand);
  if (os) addCondition("os ILIKE ?", os);
  if (maxPrice) addCondition("lowest_price <= ?", maxPrice);
  if (minRam) addCondition("ram_gb >= ?", minRam);
  if (minStorage) addCondition("storage_gb >= ?", minStorage);

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  try {
    const result = await pool.query(
      `SELECT * FROM (${PHONE_SUMMARY_SQL}) AS phone ${where} ORDER BY ${orderBy}`,
      params,
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- GET /api/phones/brands ----------
// The list of brands, used to fill the brand filter on the search page.
// (Must be above /:id, otherwise "brands" would be treated as an id.)
router.get("/brands", async (req, res) => {
  try {
    const result = await pool.query("SELECT name FROM brands ORDER BY name");
    res.json(result.rows.map((row) => row.name));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- DETAILS: GET /api/phones/:id ----------
// One phone with every retailer offer and its reviews.
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid phone id." });
  }

  try {
    const phoneResult = await pool.query(`${PHONE_SUMMARY_SQL} WHERE p.id = $1`, [id]);
    if (phoneResult.rows.length === 0) {
      return res.status(404).json({ error: "Phone not found." });
    }

    const offersResult = await pool.query(
      `SELECT r.name AS retailer, o.price_eur::float AS price_eur, o.url
       FROM offers o
       JOIN retailers r ON r.id = o.retailer_id
       WHERE o.phone_id = $1
       ORDER BY o.price_eur`,
      [id],
    );

    // Reviews are public to read; only the reviewer's display name is shown.
    const reviewsResult = await pool.query(
      `SELECT rv.id, u.display_name, rv.rating, rv.body, rv.created_at
       FROM reviews rv
       JOIN users u ON u.id = rv.user_id
       WHERE rv.phone_id = $1
       ORDER BY rv.created_at DESC`,
      [id],
    );

    res.json({
      ...phoneResult.rows[0],
      offers: offersResult.rows,
      reviews: reviewsResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

module.exports = router;
