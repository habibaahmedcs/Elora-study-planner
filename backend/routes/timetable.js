const express = require("express");
const Timetable = require("../models/Timetable");
const { validateTimetable } = require("../middleware/validate");
const { auth } = require("../middleware/auth");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res, next) => {
  try {
    res.json(await Timetable.find({ owner: req.userId }));
  } catch (err) {
    next(err);
  }
});

router.post("/", validateTimetable, async (req, res, next) => {
  try {
    const entry = await Timetable.create({ ...req.body, owner: req.userId });
    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const entry = await Timetable.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!entry) return res.status(404).json({ error: "Class not found" });
    res.json(entry);
  } catch (err) {
    next(err);
  }
});

module.exports = router;