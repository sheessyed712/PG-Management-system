import express from "express";
import AuthMiddleware from "../middleware/authMiddleware.js";
import Tenant from "../models/tenant.js";
import saveBase64File from "../utils/upload.js";
import path from "path";
import generateRandomString from "../utils/random.js";
import { getPhotoUrl } from "../utils/photo.js";

const router = express.Router();


// 👉 Create Tenant (only logged-in admin can do this)
router.post("/create", AuthMiddleware, async (req, res) => {
  try {
    const { _id: adminId, pgID } = req.admin; // from auth middleware
    const tenantData = req.body;
  

    const idProofPath = saveBase64File(tenantData.idProof);
     const dirPath = path.join("static", "uploads");
     console.log(dirPath);
     

    const tenant = new Tenant({
      ...tenantData,
      username: "PG_TNT_" + generateRandomString(8),
      password: tenantData.mobile,
      pgID,
      idProof: idProofPath,
      createdBy: adminId,
      updatedBy: adminId,
    });

    await tenant.save();
    res.status(201).json({ success: true, message: "Tenant created successfully!",  tenant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get All Tenants (only tenants under this admin’s PG)
router.get("/", AuthMiddleware, async (req, res) => {
  try {
    const { _id: adminId, pgID } = req.admin;

    const tenants = await Tenant.find({ pgID, createdBy: adminId }).select("name fatherName mobile status").sort({ createdAt: -1 });
    res.json({ success: true, tenants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get Single Tenant (only if belongs to this admin’s PG)
router.get("/:id", AuthMiddleware, async (req, res) => {
  try {
    const { _id: adminId, pgID } = req.admin;
    const tenantId = req.params.id;

    const tenant = await Tenant.findOne({ _id: tenantId, pgID, createdBy: adminId }).select("-password -__v -pgID -createdBy -updatedBy");

    if (!tenant) {
      return res.status(404).json({ success: false, message: "Tenant not found or unauthorized" });
    }

    // set photo path
    tenant.idProof = getPhotoUrl(tenant.idProof);

    res.json({ success: true, tenant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Update Tenant (only if belongs to this admin’s PG)
router.put("/:id", AuthMiddleware, async (req, res) => {
  try {
    const { _id: adminId, pgID } = req.admin;
    const tenantId = req.params.id;

    const tenant = await Tenant.findOneAndUpdate(
      { _id: tenantId, pgID, createdBy: adminId },
      { ...req.body, updatedBy: adminId },
      { new: true }
    );

    if (!tenant) {
      return res.status(404).json({ success: false, message: "Tenant not found or unauthorized" });
    }

    tenant.idProof = getPhotoUrl(tenant.idProof);

    res.json({ success: true, tenant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


export default router;
