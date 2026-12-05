require("dotenv").config();
const crypto = require("crypto");
const express = require("express");
const session = require("express-session");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const clientDistPath = path.join(__dirname, "client", "dist");
const isProduction = process.env.NODE_ENV === "production";

// The secret signs the session id cookie so it can't be forged. It should come
// from .env; without one, a random secret is used (everyone is logged out on restart).
let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  console.warn("SESSION_SECRET is not set in .env - using a random one for this run.");
  sessionSecret = crypto.randomBytes(32).toString("hex");
}

app.use(express.json());

// ---------- Sessions ----------
// After logging in, req.session.userId holds the logged-in user's id.
// The browser only stores a signed session id cookie ("connect.sid").
app.use(
  session({
    secret: sessionSecret,
    resave: false, // don't save the session again if nothing changed
    saveUninitialized: false, // only create a session once someone logs in
    cookie: {
      httpOnly: true, // client-side JavaScript can't read the cookie
      sameSite: "lax", // not sent on cross-site POSTs (helps against CSRF)
      secure: isProduction, // HTTPS only when deployed
      maxAge: 1000 * 60 * 60 * 24, // stay logged in for 1 day
    },
  }),
);

app.use(express.static(clientDistPath));

// ---------- API routes (must be ABOVE the catch-all) ----------
// PUBLIC: search phones and see their details (see routes/phones.js).
app.use("/api/phones", require("./routes/phones"));

// Register (public) and the logged-in user's own account (private) (see routes/users.js).
app.use("/api/users", require("./routes/users"));

// Logging in and out (see routes/auth.js).
app.use("/api/auth", require("./routes/auth"));

// PRIVATE: the logged-in user's favourite phones (see routes/favourites.js).
app.use("/api/favourites", require("./routes/favourites"));

// Any other /api address doesn't exist: reply with JSON, not the website.
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found." });
});

// ---------- Catch-all: send the front end for anything else ----------
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

app.listen(port, () => {
  console.log(`Phone Sniffer is running at http://localhost:${port}`);
});
