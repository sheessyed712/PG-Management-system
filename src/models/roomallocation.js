import mongoose from "mongoose";

const roomAllocationSchema = new mongoose.Schema(
  {
    // allocationID: {
    //   type: String,
    //   required: true,
    //   unique: true,
    // },
    roomID: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Room",
    },
    tenantID: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Tenant",
    },
    allocationDate: {
      type: Date,
      required: true,
    },
    deallocationDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "completed"],
      default: "active",
    },
  },
  { timestamps: true }
);

const RoomAllocation = mongoose.model("RoomAllocation", roomAllocationSchema);
export default RoomAllocation;
