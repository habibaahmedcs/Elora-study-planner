const express = require("express");
const Timetable = require("../models/Timetable");
const { validateTimetable } = require("../middleware/validate");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    res.json(await Timetable.find({ owner: req.query.owner }));
  } catch (err) {
    next(err);
  }
});

router.post("/", validateTimetable, async (req, res, next) => {
  try {
    const entry = await Timetable.create(req.body);
    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const entry = await Timetable.findByIdAndDelete(req.params.id);
    if (!entry) return res.status(404).json({ error: "Class not found" });
    res.json(entry);
  } catch (err) {
    next(err);
  }
});

module.exports = router;