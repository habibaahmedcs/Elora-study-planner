require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const errorHandler = require("./middleware/errorHandler");
if (!process.env.JWT_SECRET) {
  console.error("Missing JWT_SECRET in .env");
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use(express.static("../frontend"));

app.use("/api/users", require("./routes/users"));
app.use("/api/tasks", require("./routes/tasks"));
app.use("/api/timetable", require("./routes/timetable"));
app.use("/api/study", require("./routes/study"));

app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
    app.listen(process.env.PORT || 3000, () => console.log("API on :3000"));
  } catch (err) {
    console.error("DB failed:", err.message);
    process.exit(1);
  }
}
start();