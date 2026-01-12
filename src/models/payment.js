import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    // paymentID: {
    //   type: String,
    //   required: true,
    //   unique: true,
    // },
    tenantID: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Tenant",
    },
    // rentID: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   required: true,
    //   ref: "RentAllocation",
    // },
    amount: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
    },
    paymentDate: {
      type: Date,
      default: null, // optional
    },
    remarks: {
      type: String,
    },
    cashier: {
      type: String, // Admin who took payment
    },
    paymentType: {
      type: String,
      // enum: ["cash", "card", "upi", "bank_transfer"],
      required: true,
    },
    status: {
      type: String,
      // enum: ["paid", "unpaid", "partial"],
      default: "unpaid",
    },
    months: {
      type: [String], // ["2025-01", "2025-02", "2025-03"]
      required: true,
    },
    balance: {
      type: Number,
      default: 0,
    },
    advance: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: String,
    },
    updatedBy: {
      type: String,
    },
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
