import mongoose from "mongoose";

const pgSchema = new mongoose.Schema(
  {
    pgName: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
    },
    contact: {
      type: String,
      required: true,
    },
  },
  { timestamps: true } // auto adds createdAt & updatedAt
);

const PG = mongoose.model("PG", pgSchema);
export default PG;
