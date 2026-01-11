const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required."],
  },
  description: String,
  status: {
    type: String,
    enum: {
      values: ["Pending", "In Progress", "Completed"],
      message: "{VALUE} is not supported",
    },
    default: "Pending",
  },
  createdAt: {
    type: Date,
    default: Date.now(),
  },
  updatedAt: Date,

  image: String,
});

const Task = mongoose.model("Task", schema);

module.exports = Task;
