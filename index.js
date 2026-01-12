import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import pgRoutes from "./src/routes/pgRoutes.js";

import adminRoutes from "./src/routes/adminRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
// import tenantRoutes from "./src/controllers/tenantController.js"

import tenantRoutes from "./src/routes/tenantRoutes.js";
import roomRoutes from "./src/routes/roomRoutes.js";


import roomAllocationRoutes from "./src/routes/roomAllocationRoutes.js";
import rentAllocationRoutes from "./src/routes/rentAllocationRoutes.js";

import paymentRoutes from "./src/routes/paymentRoutes.js";
import bodyParser from "body-parser";





dotenv.config();
const app = express();

// Middleware
app.use(express.json({ limit: "50mb" }));



// Parse application/json
app.use(bodyParser.json());

// Parse application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: true }));
// app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(express.static("static"));

// add cors headers
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  if (req.method === "OPTIONS") {
    res.header("Access-Control-Allow-Methods", "PUT, POST, PATCH, DELETE, GET");
    return res.status(200).json({});
  }
  next();
});


// Routes
app.use("/api/pg", pgRoutes);
app.use("/api/admins", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/tenants", tenantRoutes)

app.use("/api/tenants", tenantRoutes);

app.use("/api/rooms", roomRoutes);

app.use("/api/allocations", roomAllocationRoutes);

app.use("/api/rents", rentAllocationRoutes);

app.use("/api/payments", paymentRoutes);
// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(9000, () => console.log("Server running on port 9000"));
  })
  .catch((err) => console.error("MongoDB connection error:", err));
