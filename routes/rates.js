// PUBLIC: today's exchange rates (connected in server.js at /api/rates).
// The data comes from the external Frankfurter API (see services/externalApi.js).
const express = require("express");
const { getExchangeRates } = require("../services/externalApi");

const router = express.Router();

// ---------- GET /api/rates ----------
router.get("/", async (req, res) => {
  try {
    res.json(await getExchangeRates());
  } catch (err) {
    console.error(err);
    // 502 = "Bad Gateway": an outside service we rely on failed.
    res.status(502).json({ error: "Exchange rates are unavailable right now." });
  }
});

module.exports = router;
