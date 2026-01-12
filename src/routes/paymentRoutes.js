import express from "express";
import AuthMiddleware from "../middleware/authMiddleware.js";
import Payment from "../models/payment.js";
import Tenant from "../models/tenant.js";
import RentAllocation from "../models/rentallocation.js";

const router = express.Router();


// 👉 Create Payment
router.post("/create", AuthMiddleware, async (req, res) => {
  try {
    const { _id: adminId, pgID } = req.admin;
    const { tenantID, amount, discount, paymentDate, remarks, paymentType, status, months, balance, advance } = req.body;

    // check if tenant belongs to this PG
    const tenant = await Tenant.findOne({ _id: tenantID, pgID });
    if (!tenant) {
      return res.status(404).json({ success: false, message: "Tenant not found or unauthorized" });
    }

    // check if rent allocation exists
    // const rent = await RentAllocation.findById(rentID);
    // if (!rent || rent.tenantID.toString() !== tenantID.toString()) {
    //   return res.status(404).json({ success: false, message: "Rent allocation not found or mismatched tenant" });
    // }

    const payment = await Payment.create({
      tenantID,
      // rentID,
      amount,
      discount,
      paymentDate,
      remarks,
      cashier: adminId,
      paymentType,
      status,
      months,
      balance,
      advance,
      createdBy: adminId,
      updatedBy: adminId,
    });

    res.status(201).json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get Payment History for a Tenant
router.get("/history/:tenantId", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;
    const tenantId = req.params.tenantId;

    const tenant = await Tenant.findOne({ _id: tenantId, pgID });
    if (!tenant) {
      return res.status(404).json({ success: false, message: "Tenant not found or unauthorized" });
    }

    const history = await Payment.find({ tenantID: tenantId })
      // .populate("rentID")
      .sort({ paymentDate: -1 });

    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get Pending Payments
router.get("/pending", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;

    const pendingPayments = await Payment.find({ status: "pending" })
      .populate({
        path: "tenantID",
        match: { pgID },
      })
      .populate("rentID");

    const filtered = pendingPayments.filter(p => p.tenantID);

    res.json({ success: true, pendingPayments: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Payments Summary
router.get("/summary", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;

    const payments = await Payment.find()
      .populate({
        path: "tenantID",
        match: { pgID },
      });

    const filtered = payments.filter(p => p.tenantID);

    const summary = {
      totalPayments: filtered.length,
      totalReceived: filtered
        .filter(p => p.status === "paid")
        .reduce((sum, p) => sum + (p.amount || 0), 0),
      totalPending: filtered
        .filter(p => p.status === "pending")
        .reduce((sum, p) => sum + (p.amount || 0), 0),
    };

    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 👉 Get All Payments (only tenants from this PG)
router.get("/", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;

    const payments = await Payment.find()
      .populate({
        path: "tenantID",
        match: { pgID },
      })

    
    res.json({ success: true, payments: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// 👉 Get Single Payment
router.get("/:id", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;
    const paymentId = req.params.id;

    const payment = await Payment.findById(paymentId)
      .populate("tenantID");
      

    if (!payment || payment.tenantID.pgID.toString() !== pgID.toString()) {
      return res.status(404).json({ success: false, message: "Payment not found or unauthorized" });
    }

    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// fetch the list of months pending rent and rent Id for given tenant
router.get("/pending-months/:tenantId", AuthMiddleware, async (req, res) => {
  try {
    const { pgID } = req.admin;
    const tenantId = req.params.tenantId;
    const tenant = await Tenant.findOne({ _id: tenantId, pgID });
    if (!tenant) {
      return res.status(404).json({ success: false, message: "Tenant not found or unauthorized" }); 
    }
    const rents = await RentAllocation.find({ tenantID: tenantId, status: "active" });  
    if (rents.length === 0) {
      return res.status(404).json({ success: false, message: "No active rent allocations found for this tenant" });
    }

    // get all payments made by this tenant
    const payments = await Payment.find({ tenantID: tenantId }).sort({ paymentDate: -1 });
    const paidMonths = payments.flatMap(p => p.months || []);
    const pendingMonths = [];
    rents.forEach(rent => {
      const start = new Date(rent.effectiveFrom);
      const end = rent.effectiveTill ? new Date(rent.effectiveTill) : new Date();
      const current = new Date(start);
      while (current <= end) {
        const monthStr = current.toISOString().slice(0, 7);
        if (!paidMonths.includes(monthStr)) {
          pendingMonths.push({ month: monthStr, rentId: rent._id });
        }
        current.setMonth(current.getMonth() + 1);
      }
    });
    res.json({ success: true, pendingMonths });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 👉 Update Payment
router.put("/:id", AuthMiddleware, async (req, res) => {
  try {
    const { _id: adminId, pgID } = req.admin;
    const paymentId = req.params.id;

    const payment = await Payment.findById(paymentId).populate("tenantID");

    if (!payment || payment.tenantID.pgID.toString() !== pgID.toString()) {
      return res.status(404).json({ success: false, message: "Payment not found or unauthorized" });
    }

    Object.assign(payment, req.body);
    payment.updatedBy = adminId;

    await payment.save();

    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


export default router;
