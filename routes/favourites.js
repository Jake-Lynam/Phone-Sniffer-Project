// PRIVATE AREA: the logged-in user's favourite phones (connected in server.js at /api/favourites).
// Every route here is protected by requireLogin, and always uses the id from the
// session, so a user can only ever see or change their own favourites.
const express = require("express");
const pool = require("../db/pool");
const requireLogin = require("../middleware/requireLogin");
const { PHONE_SUMMARY_SQL } = require("../db/phoneQueries");

const router = express.Router();

// Protect every route below: no session => 401, the handler never runs.
router.use(requireLogin);

// PostgreSQL's error code for a foreign key that points at nothing (e.g. no such phone).
const FOREIGN_KEY_VIOLATION = "23503";

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// ---------- READ: GET /api/favourites ----------
// The logged-in user's favourite phones, newest first.
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT phone.*, f.added_at
       FROM (${PHONE_SUMMARY_SQL}) AS phone
       JOIN favourites f ON f.phone_id = phone.id
       WHERE f.user_id = $1
       ORDER BY f.added_at DESC`,
      [req.session.userId],
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- CREATE: POST /api/favourites ----------
// Body: { "phoneId": 5 }. Adds the phone to the logged-in user's favourites.
router.post("/", async (req, res) => {
  const phoneId = parseId(req.body?.phoneId);
  if (!phoneId) {
    return res.status(400).json({ error: "A valid phoneId is required." });
  }

  try {
    // ON CONFLICT DO NOTHING: adding the same phone twice is not an error.
    await pool.query(
      `INSERT INTO favourites (user_id, phone_id) VALUES ($1, $2)
       ON CONFLICT (user_id, phone_id) DO NOTHING`,
      [req.session.userId, phoneId],
    );
    res.status(201).json({ phoneId });
  } catch (err) {
    if (err.code === FOREIGN_KEY_VIOLATION) {
      return res.status(404).json({ error: "Phone not found." });
    }
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- DELETE: DELETE /api/favourites/:phoneId ----------
// Removes one phone from the logged-in user's favourites.
router.delete("/:phoneId", async (req, res) => {
  const phoneId = parseId(req.params.phoneId);
  if (!phoneId) {
    return res.status(400).json({ error: "Invalid phone id." });
  }

  try {
    const result = await pool.query(
      "DELETE FROM favourites WHERE user_id = $1 AND phone_id = $2 RETURNING phone_id",
      [req.session.userId, phoneId],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "That phone is not in your favourites." });
    }
    res.json({ phoneId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

module.exports = router;
