// Handles logging in and out (connected in server.js at /api/auth).
const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../db/pool");
const startSession = require("../utils/startSession");
const { loginLimiter } = require("../middleware/rateLimits");

const router = express.Router();

// ---------- LOG IN: POST /api/auth/login ----------
// Called by the Log in form. Checks the email and password and, if they match,
// starts a session and sends back the user's details (never the password hash).
// loginLimiter blocks an address after 10 wrong passwords in 15 minutes (429).
router.post("/login", loginLimiter, async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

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

    // Remember who is logged in. The browser only gets a signed session id cookie;
    // the user id itself stays on the server.
    await startSession(req, user.id);

    // Remove the hash before sending the user back to the website.
    const { password_hash, ...publicUser } = user;
    res.json(publicUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error." });
  }
});

// ---------- LOG OUT: POST /api/auth/logout ----------
// Destroys the session on the server and clears the cookie in the browser.
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Could not log out." });
    }
    res.clearCookie("connect.sid");
    res.json({ message: "You have been logged out." });
  });
});

module.exports = router;
