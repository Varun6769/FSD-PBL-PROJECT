const express = require("express");
const router = express.Router();
const User = require("../models/User");
const LoginHistory = require("../models/LoginHistory"); // <-- add this

// SIGNUP
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  const user = new User({ name, email, password });
  await user.save();

  res.json({ message: "Signup success", token: "dummy_token" });
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user)
    return res.status(400).json({ message: "User not found" });

  if (user.password !== password)
    return res.status(400).json({ message: "Incorrect password" });

  // Save login entry to MongoDB
  await LoginHistory.create({
    email: email,
    loginTime: new Date(),
  });

  res.json({ message: "Login success!", token: "dummy_token" });
});

// GET ALL USERS (ADMIN)
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }); // newest first
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users" });
  }
});

// GET LOGIN HISTORY (ADMIN)
router.get("/logins", async (req, res) => {
  try {
    const logs = await LoginHistory.find().sort({ loginTime: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching login history" });
  }
});

module.exports = router;
