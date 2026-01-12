import express from "express";
import jwt from "jsonwebtoken";
import Admin from "../models/admin.js";

const router = express.Router();

// 🔑 Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "defaultsecret", {
    expiresIn: "30d",
  });
};

// ✅ Admin Login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const admin = await Admin.findOne({ username });

    if (admin && (await admin.matchPassword(password))) {
      admin.lastSeen = new Date();
      await admin.save();

      res.json({
        _id: admin._id,
        pgID: admin.pgID,
        username: admin.username,
        email: admin.email,
        name: admin.name,
        token: generateToken(admin._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
