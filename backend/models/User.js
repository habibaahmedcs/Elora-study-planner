const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, lowercase: true, minlength: 3, maxlength: 20 },
  password: { type: String, required: true },
  name: { type: String, trim: true, default: "" },
  email: { type: String, trim: true, default: "" },
  age: { type: Number, min: 5, max: 120 },
  avatar: { type: String, default: "" }
}, {
  toJSON: {
      virtuals: true,
    transform(doc, ret) {
      delete ret.password;
      return ret;
    }
  }
});

module.exports = mongoose.model("User", userSchema);