const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true },
  time: { type: Number, required: true },
  priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
  category: {
    type: String,
    enum: ["study", "assignment", "exam", "project", "personal", "other"],
    default: "other"
  },
  completed: { type: Boolean, default: false },
  notified: { type: Boolean, default: false },
  reminded3h: { type: Boolean, default: false },
    reminded1h: { type: Boolean, default: false }
}, { toJSON: { virtuals: true } });

module.exports = mongoose.model("Task", taskSchema);

