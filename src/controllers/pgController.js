import PG from "../models/pgmodel.js";

// ✅ Create a new PG
export const createPG = async (req, res) => {
  try {
    const { pgName, address, contact } = req.body;

    const newPG = new PG({
      pgName,
      address,
      contact,
    });

    await newPG.save();
    res.status(201).json({ message: "PG created successfully", data: newPG });
  } catch (error) {
    res.status(500).json({ message: "Error creating PG", error: error.message });
  }
};

// ✅ Get all PGs
export const getAllPGs = async (req, res) => {
  try {
    const pgs = await PG.find();
    res.status(200).json(pgs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching PGs", error: error.message });
  }
};

// ✅ Get PG by ID
export const getPGById = async (req, res) => {
  try {
    const { id } = req.params;
    const pg = await PG.findById(id);

    if (!pg) {
      return res.status(404).json({ message: "PG not found" });
    }
    res.status(200).json(pg);
  } catch (error) {
    res.status(500).json({ message: "Error fetching PG", error: error.message });
  }
};

// ✅ Update PG by ID
export const updatePG = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    const pg = await PG.findByIdAndUpdate(id, updatedData, {
      new: true,
    });

    if (!pg) {
      return res.status(404).json({ message: "PG not found" });
    }

    res.status(200).json({ message: "PG updated successfully", data: pg });
  } catch (error) {
    res.status(500).json({ message: "Error updating PG", error: error.message });
  }
};


export default { createPG, getAllPGs, getPGById, updatePG };