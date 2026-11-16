// Handles logging in (connected in server.js at /api/auth).
const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../db/pool");

const router = express.Router();

// ---------- LOG IN: POST /api/auth/login ----------
// Called by the Log in form. Checks the email and password and, if they match,
// sends back the user's details (never the password hash).
router.post("/login", async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const result = await pool.query(
      "SELECT id, email, display_name, created_at, password_hash FROM users WHERE email = $1",
      [email],
    );
    const user = result.rows[0];

    // bcrypt.compare scrambles the typed password the same way and checks it
    // against the stored hash. The real password is never stored or compared directly.
    const passwordMatches = user && (await bcrypt.compare(password, user.password_hash));

    if (!passwordMatches) {
      // Same message for "no such email" and "wrong password", so nobody can use
      // this form to find out which emails have accounts.
      return res.status(401).json({ error: "Incorrect email or password." });
    }

    // Remove the hash before sending the user back to the website.
    const { password_hash, ...publicUser } = user;
    res.json(publicUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

module.exports = router;
