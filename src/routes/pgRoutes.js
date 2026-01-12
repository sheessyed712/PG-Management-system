import express from "express";
import {
  createPG,
  getAllPGs,
  getPGById,
  updatePG,
} from "../controllers/pgController.js";

const router = express.Router();

// Create PG
router.post("/", createPG);

// Get all PGs
router.get("/", getAllPGs);

// Get PG by ID
router.get("/:id", getPGById);

// Update PG
router.put("/:id", updatePG);

export default router;
    