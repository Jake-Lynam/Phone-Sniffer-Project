// Handles every request that starts with /api/users (connected in server.js).
// This is the only file that runs SQL on the users table.
const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../db/pool");

const router = express.Router();

// How many rounds bcrypt uses to scramble a password. 10 is the usual default.
const SALT_ROUNDS = 10;

// The columns that are safe to send to the website. password_hash is never sent.
const PUBLIC_COLUMNS = "id, email, display_name, created_at";

// PostgreSQL's error code for breaking a UNIQUE rule (e.g. an email already used).
const UNIQUE_VIOLATION = "23505";

// Turns the :id in the URL into a whole number, or null if it isn't one.
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// ---------- CREATE: POST /api/users ----------
// Called by the Register form. Saves a new user and sends them back.
router.post("/", async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }

  try {
    // Scramble the password so the real one is never stored in the database.
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // $1, $2, $3 are placeholders: the values are sent separately from the SQL,
    // which protects against SQL injection.
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, display_name)
       VALUES ($1, $2, $3)
       RETURNING ${PUBLIC_COLUMNS}`,
      [email, passwordHash, name],
    );

    // 201 = "Created".
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === UNIQUE_VIOLATION) {
      // 409 = "Conflict": someone already registered with this email.
      return res.status(409).json({ error: "Email already registered." });
    }
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- READ: GET /api/users/:id ----------
// Called by the Profile page. Sends back one user's details.
router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid user id." });
  }

  try {
    const result = await pool.query(
      `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- UPDATE: PUT /api/users/:id ----------
// Called by the "Save new name" button on the Profile page.
router.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const name = req.body.name?.trim();

  if (!id) {
    return res.status(400).json({ error: "Invalid user id." });
  }
  if (!name) {
    return res.status(400).json({ error: "Name is required." });
  }

  try {
    const result = await pool.query(
      `UPDATE users SET display_name = $1
       WHERE id = $2
       RETURNING ${PUBLIC_COLUMNS}`,
      [name, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- DELETE: DELETE /api/users/:id ----------
// Called by the "Delete account" button on the Profile page.
// The user's reviews and favourites are removed too (ON DELETE CASCADE in schema.sql).
router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Invalid user id." });
  }

  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING id",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json({ message: "Account deleted.", id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

module.exports = router;
