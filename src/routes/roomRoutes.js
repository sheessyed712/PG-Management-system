import express from "express";
import AuthMiddleware from "../middleware/authMiddleware.js";
import Room from "../models/room.js";

const router = express.Router();


// 👉 Create Room
router.post("/create", AuthMiddleware, async (req, res) => {
  try {
    const { _id: adminId, pgID } = req.admin;
    const { roomNumber, floor, capacity, status, defaultRent } = req.body;
    // check if room number already exists in this PG
    const existingRoom = await Room.findOne({ roomNumber, floor, pgID });
    if (existingRoom) {
      return res.status(400).json({ success: false, message: "Room number at given floor already exists!" });
    } 

    const room = await Room.create({
      pgID,
      roomNumber,
      floor,
      capacity,
      status,
      defaultRent,
      createdBy: adminId,
      updatedBy: adminId,
    });

    res.status(201).json({ success: true, room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get All Rooms (only for logged-in admin’s PG)
router.get("/", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;

    const rooms = await Room.find({ pgID });
    res.json({ success: true, rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get Single Room (only if belongs to admin’s PG)
router.get("/:id", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;
    const roomId = req.params.id;

    const room = await Room.findOne({ _id: roomId, pgID });

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found or unauthorized" });
    }

    res.json({ success: true, room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Update Room (only if belongs to admin’s PG)
router.put("/:id", AuthMiddleware, async (req, res) => {
  try {
    const { _id: adminId, pgID } = req.admin;
    const roomId = req.params.id;

    // check if room number already exists in this PG
    const existingRoom = await Room.findOne({ roomNumber: req.body.roomNumber, pgID, _id: { $ne: roomId } });
    if (existingRoom) {
      return res.status(400).json({ success: false, message: "Room number already exists!" });
    }

    const room = await Room.findOneAndUpdate(
      { _id: roomId, pgID }, // ensure room belongs to admin’s PG
      { ...req.body, updatedBy: adminId },
      { new: true }
    );

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found or unauthorized" });
    }

    res.json({ success: true, room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


export default router;
