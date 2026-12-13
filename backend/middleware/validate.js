function validateSignup(req, res, next) {
  if (String(req.body.password || "").length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }
  next();
}

function validateTimetable(req, res, next) {
  if (req.body.start >= req.body.end) {
    return res.status(400).json({ error: "End time must be after start time." });
  }
  next();
}

function validateSession(req, res, next) {
  if (req.body.end <= req.body.start) {
    return res.status(400).json({ error: "End must be after start." });
  }
  next();
}

module.exports = { validateSignup, validateTimetable, validateSession };