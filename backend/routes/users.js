const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { validateSignup } = require("../middleware/validate");
const { auth, signToken } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", validateSignup, async (req, res, next) => {
  try {
    const password = await bcrypt.hash(req.body.password, 10);
    const user = await User.create({ username: req.body.username, password });
    res.status(201).json({ ...user.toJSON(), token: signToken(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim().toLowerCase();
    const user = await User.findOne({ username });
    const ok = user && await bcrypt.compare(String(req.body.password || ""), user.password);
    if (!ok) {
      return res.status(401).json({ error: "Wrong username or password." });
    }
    res.json({ ...user.toJSON(), token: signToken(user) });
  } catch (err) {
    next(err);
  }
});
router.use(auth);

function ownProfileOnly(req, res, next) {
  if (req.params.id !== req.userId) {
    return res.status(403).json({ error: "Not allowed." });
  }
  next();
}

router.get("/:id", ownProfileOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", ownProfileOnly, async (req, res, next) => {
  try {
    const { name, email, age, avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { name, email, age, avatar },
      { new: true, runValidators: true });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

module.exports = router;