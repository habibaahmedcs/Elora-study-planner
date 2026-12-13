const mongoose = require("mongoose");

const studySessionSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  subject: { type: String, trim: true, default: "General" },
  start: { type: Number, required: true },
  end: { type: Number, required: true },
  minutes: { type: Number, default: 0 }
  }, { toJSON: { virtuals: true } });


module.exports = mongoose.model("StudySession", studySessionSchema);