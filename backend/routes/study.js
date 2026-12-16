const express = require("express");
const StudySession = require("../models/StudySession");
const { validateSession } = require("../middleware/validate");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res, next) => {
  try {
    res.json(await StudySession.find({ owner: req.userId }));
  } catch (err) {
    next(err);
  }
});

router.post("/", validateSession, async (req, res, next) => {
  try {
    const session = await StudySession.create({ ...req.body, owner: req.userId });
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const session = await StudySession.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(session);
  } catch (err) {
    next(err);
  }
});

module.exports = router;