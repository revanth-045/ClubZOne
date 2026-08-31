import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../lib/jwt.js";

export const signUp = async (req, res) => {
  console.log('SIGNUP HIT:', req.method, req.path, req.body);
  try {
    console.log("Requested for Signup");

    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password) return res.status(400).json({ message: "Please fill all fields" });

    if (password.length < 6) return res.status(400).json({ message: "Password must be 6+ characters" });

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    // Never let a signup body escalate to superAdmin — that role is granted
    // out of band, not claimed at the door.
    const safeRole = ["user", "admin"].includes(role) ? role : "user";

    const newUser = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: safeRole
    });

    generateToken(newUser, res);

    res.status(201).json({
      _id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) return res.status(400).json({ message: "All fields required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: "Invalid credentials" });

    generateToken(user, res);

    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    });
  } catch {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const logout = (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("jwt", {
    httpOnly: true,
    sameSite: isProd ? "None" : "Lax",
    secure: isProd
  });
  res.status(200).json({ message: "Logged out" });
};

export const checkAuth = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.status(200).json(user);
  } catch {
    res.status(500).json({ message: "Internal Server Error" });
  }
};
