const User = require("../Models/UserModels.js");
const bcrypt = require("bcrypt");
const { signToken } = require("../Utils/authToken");

const signup = async (req, res) => {
  try {
    const fullname = String(req.body?.fullname || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = req.body?.password;
    if (!fullname || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ message: "Valid name, email and password (at least 8 characters) are required" });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ fullname, email, password: passwordHash });
    const safeUser = { _id: user._id, fullname: user.fullname, email: user.email };
    return res.status(201).json({ message: "User created successfully", user: safeUser, token: signToken(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "User already exists" });
    console.error("Signup failed:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const login = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = req.body?.password;
    if (!email || typeof password !== "string") return res.status(400).json({ message: "Email and password are required" });
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Invalid email or password" });
    const safeUser = { _id: user._id, fullname: user.fullname, email: user.email };
    return res.status(200).json({ message: "Login successful", user: safeUser, token: signToken(user) });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = { signup, login };
