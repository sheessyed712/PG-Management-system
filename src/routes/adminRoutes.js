import express from "express";
import Admin from "../models/admin.js";

const router = express.Router();


// ✅ Create a new Admin
router.post("/", async (req, res) => {
  try {
    const admin = new Admin(req.body);
    await admin.save();
    res.status(201).json(admin);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});


// ✅ Get all Admins
router.get("/", async (req, res) => {
  try {
    const admins = await Admin.find().populate("pgID", "pgName address contact");
    res.json(admins);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ Get Admin by ID
router.get("/:id", async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id).populate("pgID", "pgName address contact");
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    res.json(admin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ Update Admin by ID
router.put("/:id", async (req, res) => {
  try {
    const admin = await Admin.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    res.json(admin);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
