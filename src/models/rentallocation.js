import mongoose from "mongoose";

const rentAllocationSchema = new mongoose.Schema(
  {
    // rentID: {
    //   type: String,
    //   required: true,
    //   unique: true,
    // },
    tenantID: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Tenant",
    },
    rentAmount: {
      type: Number,
      required: true,
    },
    effectiveFrom: {
      type: Date,
      required: true, // format: yyyy-mm-dd
    },
    effectiveTill: {
      type: Date, // can be null => ongoing
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "expired"],
      default: "active",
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

const RentAllocation = mongoose.model("RentAllocation", rentAllocationSchema);
export default RentAllocation;
