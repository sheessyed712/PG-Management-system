import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    // roomID: {
    //   type: String,
    //   required: true,
    //   unique: true,
    // },
    pgID: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "PG", // link room to a PG
    },
    roomNumber: {
      type: String,
      required: true,
      // unique: true,
    },
    floor: {
      type: String,
    },
    capacity: {
      type: Number,
      enum: [1, 2, 3], // single, double, triple sharing
      required: true,
    },
    status: {
      type: String,
      enum: ["available", "occupied", "maintenance"],
      default: "available",
    },
    defaultRent: {
      type: Number,
      required: true,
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

const Room = mongoose.model("Room", roomSchema);
export default Room;
