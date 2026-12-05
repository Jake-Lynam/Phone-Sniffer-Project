// Limits how often someone can try to log in or register, to slow down
// password guessing (brute force) and mass account creation.
// Counts are kept per IP address, in memory (they reset when the server restarts).
// Uses express-rate-limit: https://www.npmjs.com/package/express-rate-limit
const rateLimit = require("express-rate-limit");

// Same JSON shape as every other API error, so the forms show the message.
function tooManyRequests(message) {
  return (req, res) => res.status(429).json({ error: message });
}

// Log in: 10 tries per 15 minutes. Successful logins don't count against the limit,
// so only wrong passwords use it up.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8", // tells the browser when it can try again (RateLimit headers)
  legacyHeaders: false,
  handler: tooManyRequests("Too many login attempts. Please wait 15 minutes and try again."),
});

// Register: 5 new accounts per hour from the same address.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: tooManyRequests("Too many accounts created. Please try again later."),
});

module.exports = { loginLimiter, registerLimiter };
