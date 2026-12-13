const mongoose = require("mongoose");

const timetableSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  day: {
    type: String,
    enum: ["saturday", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday"],
    required: true
  },
  start: { type: String, required: true },
  end: { type: String, required: true },
  subject: { type: String, required: true, trim: true },
  room: { type: String, trim: true, default: "" },
  type: { type: String, enum: ["lec", "lab"], default: "lec" }
}, { toJSON: { virtuals: true } });


module.exports = mongoose.model("Timetable", timetableSchema);