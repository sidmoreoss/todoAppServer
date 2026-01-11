const jwt = require("jsonwebtoken");
const User = require("../models/user.js");
const asyncErrorHandler =
  require("../controllers/errorController").asyncErrorHandler;

exports.register = asyncErrorHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: "User already exists" });

  await User.create({ name, email, password });
  res.status(201).json({ message: "User registered successfully" });
});

exports.login = asyncErrorHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const isMatch = await user.isValidPassword(password);
  if (!isMatch) {
    throw new Error("Invalid password");
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

  res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email },
  });
});

exports.logout = asyncErrorHandler(async (req, res) => {});
