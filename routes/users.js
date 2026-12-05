// Handles every request that starts with /api/users (connected in server.js).
// This is the only file that runs SQL on the users table.
//
// Registering is public. Everything else is PRIVATE: it uses /me and the id saved
// in the session, never an id typed in the URL, so a user can only read, change
// or delete their own account.
const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../db/pool");
const requireLogin = require("../middleware/requireLogin");
const startSession = require("../utils/startSession");
const { registerLimiter } = require("../middleware/rateLimits");

const router = express.Router();

// How many rounds bcrypt uses to scramble a password. 10 is the usual default.
const SALT_ROUNDS = 10;

// The columns that are safe to send to the website. password_hash is never sent.
const PUBLIC_COLUMNS = "id, email, display_name, created_at";

// PostgreSQL's error code for breaking a UNIQUE rule (e.g. an email already used).
const UNIQUE_VIOLATION = "23505";

// A simple email format check (the server must validate, not just the browser).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Reads a text field from the request body, or "" if it is missing or not text.
function readText(body, field) {
  return typeof body?.[field] === "string" ? body[field].trim() : "";
}

// ---------- CREATE: POST /api/users (public) ----------
// Called by the Register form. Saves a new user, logs them in and sends them back.
// registerLimiter allows 5 new accounts per hour from one address (429 after that).
router.post("/", registerLimiter, async (req, res) => {
  const name = readText(req.body, "name");
  const email = readText(req.body, "email").toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (name.length > 100) {
    return res.status(400).json({ error: "Name must be 100 characters or fewer." });
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 255) {
    return res.status(400).json({ error: "Please enter a valid email address." });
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
    const user = result.rows[0];

    // New accounts are logged in straight away.
    await startSession(req, user.id);

    // 201 = "Created".
    res.status(201).json(user);
  } catch (err) {
    if (err.code === UNIQUE_VIOLATION) {
      // 409 = "Conflict": someone already registered with this email.
      return res.status(409).json({ error: "Email already registered." });
    }
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// Every route below this line needs a logged-in user.
router.use("/me", requireLogin);

// ---------- READ: GET /api/users/me (private) ----------
// Called by the Profile page, and when the website loads to check who is logged in.
router.get("/me", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
      [req.session.userId],
    );

    if (result.rows.length === 0) {
      // The account was deleted, so end this session too.
      return req.session.destroy(() => res.status(401).json({ error: "You must be logged in to do that." }));
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- UPDATE: PUT /api/users/me (private) ----------
// Called by the "Save name" button on the Profile page.
router.put("/me", async (req, res) => {
  const name = readText(req.body, "name");

  if (!name) {
    return res.status(400).json({ error: "Name is required." });
  }
  if (name.length > 100) {
    return res.status(400).json({ error: "Name must be 100 characters or fewer." });
  }

  try {
    const result = await pool.query(
      `UPDATE users SET display_name = $1
       WHERE id = $2
       RETURNING ${PUBLIC_COLUMNS}`,
      [name, req.session.userId],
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

// ---------- DELETE: DELETE /api/users/me (private) ----------
// Called by the "Delete account" button on the Profile page. Deletes the account,
// then ends the session. The user's reviews and favourites are removed too
// (ON DELETE CASCADE in schema.sql).
router.delete("/me", async (req, res) => {
  try {
    await pool.query("DELETE FROM users WHERE id = $1", [req.session.userId]);

    req.session.destroy((err) => {
      if (err) console.error(err);
      res.clearCookie("connect.sid");
      res.json({ message: "Account deleted." });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

module.exports = router;
