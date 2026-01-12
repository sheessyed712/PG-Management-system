import express from "express"
import AuthMiddleware from "../middleware/authMiddleware.js"

const router = express.Router()

router.post("/create", AuthMiddleware, (req, res) => {
    const {pgID, _id: adminId} = req.admin;
    
    res.json({pgID, adminId})
})


export default router;