require("dotenv").config();
const express = require("express");
const path = require("path");
const pool = require("./db/pool");

const app = express();
const port = process.env.PORT || 3000;
const clientDistPath = path.join(__dirname, "client", "dist");

app.use(express.json());
app.use(express.static(clientDistPath));

// ---------- API routes (must be ABOVE the catch-all) ----------
app.get("/api/phones", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, model, quality_score FROM phones ORDER BY id"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// User accounts: create, read, update and delete (see routes/users.js).
app.use("/api/users", require("./routes/users"));

// Logging in (see routes/auth.js).
app.use("/api/auth", require("./routes/auth"));

// ---------- Catch-all: send the front end for anything else ----------
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

app.listen(port, () => {
  console.log(`Phone Sniffer is running at http://localhost:${port}`);
});