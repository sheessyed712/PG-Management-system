import express from "express";
import AuthMiddleware from "../middleware/authMiddleware.js";
import RoomAllocation from "../models/roomallocation.js";
import Room from "../models/room.js";
import Tenant from "../models/tenant.js";



const router = express.Router();


// 👉 Create Room Allocation
router.post("/create", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;
    const { roomID, tenantID, allocationDate } = req.body;

    // check if room belongs to this PG
    const room = await Room.findOne({ _id: roomID, pgID });
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found or unauthorized" });
    }

    // check if tenant belongs to this PG
    const tenant = await Tenant.findOne({ _id: tenantID, pgID });
    if (!tenant) {
      return res.status(404).json({ success: false, message: "Tenant not found or unauthorized" });
    }
    // Rule 1: Check if tenant already has an allocation
    const tenantExists  = await RoomAllocation.findOne({ tenantID, status: "active" });
    if (tenantExists) {
      return res.status(400).json({ message: "Tenant already allocated to a room" });
    }
    // Rule 2: Check room capacity
    const rooms = await Room.findById(roomID);
    const currentAllocations  = await RoomAllocation.countDocuments({ roomID, status: "active" });
    if (currentAllocations >= rooms.capacity) {
      return res.status(400).json({ message: "Room capacity full" });
    }
    // Rule 3: Prevent duplicate allocation
    const duplicate  = await RoomAllocation.findOne({ tenantID, roomID, status: "active" });
    if (duplicate) {
      return res.status(400).json({ message: "Tenant already in this room" });
    }
    // Create allocation  

    const allocation = await RoomAllocation.create({
      roomID,
      tenantID,
      allocationDate,
      status: "active",
    });

    // Update room status to "occupied"
    // room.status = "occupied";
    await room.save();

    res.status(201).json({ success: true, allocation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get All Allocations (for admin’s PG)
router.get("/", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;

    const allocations = await RoomAllocation.find()
      .populate({
        path: "roomID",
        match: { pgID }, // filter by admin’s PG
      })
      .populate({
        path: "tenantID",
        match: { pgID }, // filter by admin’s PG
      });

    // remove null entries (rooms/tenants not from this PG)
    const filtered = allocations.filter(a => a.roomID && a.tenantID);

    res.json({ success: true, allocations: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get Single Allocation
router.get("/:id", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;
    const allocationId = req.params.id;

    const allocation = await RoomAllocation.findById(allocationId)
      .populate("roomID")
      .populate("tenantID");

    if (!allocation || allocation.roomID.pgID.toString() !== pgID.toString()) {
      return res.status(404).json({ success: false, message: "Allocation not found or unauthorized" });
    }

    res.json({ success: true, allocation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// // 👉 Update Allocation (deallocate or change status)
// router.put("/:id", AuthMiddleware, async (req, res) => {
//   try {
//     const { pgID } = req.admin;
//     const allocationId = req.params.id;

//     const allocation = await RoomAllocation.findById(allocationId)
//       .populate("roomID");

//     if (!allocation || allocation.roomID.pgID.toString() !== pgID.toString()) {
//       return res.status(404).json({ success: false, message: "Allocation not found or unauthorized" });
//     }

//     Object.assign(allocation, req.body);
    

//     // if deallocating, free up the room
//     if (req.body.status === "completed" || req.body.deallocationDate) {
//       allocation.status = "completed";
//       allocation.roomID.status = "available";
//       await allocation.roomID.save();
//     }

//     await allocation.save();

//     res.json({ success: true, allocation });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });


// 👉 Update Allocation (deallocate or edit allocation)
router.put("/:id", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;
    const allocationId = req.params.id;

    const allocation = await RoomAllocation.findById(allocationId).populate("roomID");

    if (!allocation || allocation.roomID.pgID.toString() !== pgID.toString()) {
      return res.status(404).json({ success: false, message: "Allocation not found or unauthorized" });
    }

    // Prevent same tenant being allocated to multiple rooms
    if (req.body.tenantID && req.body.tenantID.toString() !== allocation.tenantID.toString()) {
      const alreadyAllocated = await RoomAllocation.findOne({
        tenantID: req.body.tenantID,
        status: "active",
        _id: { $ne: allocationId }
      });
      if (alreadyAllocated) {
        return res.status(400).json({ success: false, message: "Tenant is already allocated to another room" });
      }
    }

    // Apply updates
    Object.assign(allocation, req.body);

    // Handle deallocation
    if (req.body.status === "completed" || req.body.deallocationDate) {
      allocation.status = "completed";
      allocation.deallocationDate = req.body.deallocationDate || new Date();

      // Check if all allocations for this room are completed
      const activeAllocations = await RoomAllocation.countDocuments({
        roomID: allocation.roomID._id,
        status: "active"
      });

      if (activeAllocations === 0) {
        allocation.roomID.status = "available"; // only free if no active tenants left
        await allocation.roomID.save();
      }
    }

    await allocation.save();

    res.json({ success: true, allocation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


export default router;
