// Logs a user in by saving their id in the session (used by login and register).
// regenerate() gives the browser a brand new session id first, so an id that
// existed before logging in can't be reused to hijack the account (session fixation).
function startSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = userId;
      req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });
  });
}

module.exports = startSession;
