const express = require("express");
const StudySession = require("../models/StudySession");
const { validateSession } = require("../middleware/validate");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    res.json(await StudySession.find({ owner: req.query.owner }));
  } catch (err) {
    next(err);
  }
});

router.post("/", validateSession, async (req, res, next) => {
  try {
    const session = await StudySession.create(req.body);
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const session = await StudySession.findByIdAndDelete(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(session);
  } catch (err) {
    next(err);
  }
});

module.exports = router;