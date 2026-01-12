import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
    {
        // tenantID: {
        //     type: String,
        //     required: true,
        //     unique: true,
        // },
        pgID: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "PG", // links tenant to a PG
        },
        
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
        },
        name: {
            type: String,
            required: true,
        },
        fatherName: {
            type: String,
        },
        mobile: {
            type: String,
            required: true,
        },
        parentMobile: {
            type: String,
        },
        address: {
            type: String,
        },
        occupation: {
            type: String, // student, employee, etc.
        },
        idProof: {
            type: String, // PAN, Driving License, Voter ID, etc.
        },
        adhaarNumber: {
            type: String,
        },
        status: {
            type: String,
            enum: ["active", "inactive", "left"],
            default: "active",
        },
        bookingDate: {
            type: Date,
        },
        joiningDate: {
            type: Date,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "admin",
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "admin",
        },
    },
    { timestamps: true }
);

tenantSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// 🔑 Method to check password
tenantSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const Tenant = mongoose.model("Tenant", tenantSchema);
export default Tenant;
