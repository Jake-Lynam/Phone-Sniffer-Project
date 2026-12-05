// Protects private API routes: only logged-in users get through.
// Logging in (routes/auth.js) stores the user's id in req.session.userId.
// If there is no session, the request is stopped here with 401 "Unauthorized",
// so the private data can't be reached by typing the URL into the address bar
// (hiding buttons on the website is not enough on its own).
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "You must be logged in to do that." });
  }
  next();
}

module.exports = requireLogin;
