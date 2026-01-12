import express from "express";
import AuthMiddleware from "../middleware/authMiddleware.js";
import RentAllocation from "../models/rentallocation.js";
import Tenant from "../models/tenant.js";

const router = express.Router();


// 👉 Create Rent Allocation
router.post("/create", AuthMiddleware, async (req, res) => {
    try {
        const { pgID, _id: adminId } = req.admin;
        const { tenantID, rentAmount, effectiveFrom, effectiveTill } = req.body;

        // check if tenant belongs to this PG
        const tenant = await Tenant.findOne({ _id: tenantID, pgID });
        if (!tenant) {
            return res.status(404).json({ success: false, message: "Tenant not found or unauthorized" });
            
        }

        // mark old active rents as expired
        //    remove 1 day from effectiveFrom to avoid overlap
        const oldRent = await RentAllocation.findOne({ tenantID, status: "active" }).sort({ effectiveFrom: -1 });
        if (oldRent) {
            if (new Date(oldRent.effectiveFrom) >= new Date(effectiveFrom)) {
                return res.status(400).json({ success: false, message: "New effectiveFrom date must be after the current active rent's effectiveFrom date" });
            }

            const effectiveTillDate = new Date(effectiveFrom);
            effectiveTillDate.setDate(effectiveTillDate.getDate() - 1);

            await RentAllocation.findOneAndUpdate(
                { _id: oldRent._id },
                { effectiveTill: effectiveTillDate, updatedBy: adminId }
            );
        }

        const rent = await RentAllocation.create({
            tenantID,
            rentAmount,
            effectiveFrom,
            effectiveTill,
            createdBy: adminId,
            status: "active",
        });

        res.status(201).json({ success: true, data: rent });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


// 👉 Get All Rent Allocations (for tenants of this admin’s PG)
router.get("/", AuthMiddleware, async (req, res) => {
    try {
        const { pgID } = req.admin;

        const rents = await RentAllocation.find()
            .populate({
                path: "tenantID",
                match: { pgID }, // only tenants of this PG
            });

        const filtered = rents.filter(r => r.tenantID);

        res.json({ success: true, rents: filtered });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


// 👉 Get Single Rent Allocation
router.get("/:id", AuthMiddleware, async (req, res) => {
    try {
        const { pgID } = req.admin;
        const rentId = req.params.id;

        const rent = await RentAllocation.findById(rentId).populate("tenantID");

        if (!rent || rent.tenantID.pgID.toString() !== pgID.toString()) {
            return res.status(404).json({ success: false, message: "Rent allocation not found or unauthorized" });
        }

        res.json({ success: true, rent });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


// 👉 Update Rent Allocation
router.put("/:id", AuthMiddleware, async (req, res) => {
    try {
        const { pgID, _id: adminId } = req.admin;
        const rentId = req.params.id;

        const rent = await RentAllocation.findById(rentId).populate("tenantID");

        if (!rent || rent.tenantID.pgID.toString() !== pgID.toString()) {
            return res.status(404).json({ success: false, message: "Rent allocation not found or unauthorized" });
        }

        Object.assign(rent, req.body);
        rent.updatedBy = adminId;

        // if effectiveTill date is passed, mark as expired
        if (req.body.effectiveTill && new Date(req.body.effectiveTill) < new Date()) {
            rent.status = "expired";
        }

        await rent.save();

        res.json({ success: true, rent });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// get active rent for a tenant
router.get("/tenant/:tenantId", AuthMiddleware, async (req, res) => {
    try {
        const { pgID } = req.admin;
        const tenantId = req.params.tenantId;
        const tenant = await Tenant.findOne({ _id: tenantId, pgID });
        if (!tenant) {
            return res.status(404).json({ success: false, message: "Tenant not found or unauthorized" });
        }
        const rents = await RentAllocation.find({ tenantID: tenantId, status: "active" })
            .sort({ effectiveFrom: -1 });
        res.json({ success: true, rents });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

export default router;
