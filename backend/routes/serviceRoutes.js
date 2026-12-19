const express = require("express");
const Service = require("../models/Service");
const router = express.Router();

const allowedStatuses = ["Pending", "In Progress", "Completed"];

router.get("/", async (req, res) => {
  try {
    const records = await Service.find().sort({ createdAt: -1 });
    res.json(records);
  } catch (err) { res.status(500).json({ message: "Could not fetch records." }); }
});

router.post("/", async (req, res) => {
  try {
    const { customerName, vehicleNumber, vehicleModel, serviceDate, serviceType } = req.body;
    if (![customerName, vehicleNumber, vehicleModel, serviceDate, serviceType].every(v => String(v || "").trim())) {
      return res.status(400).json({ message: "All fields are required." });
    }
    const record = await Service.create({ customerName, vehicleNumber, vehicleModel, serviceDate, serviceType });
    res.status(201).json({ message: "Service record created successfully.", record });
  } catch (err) { res.status(400).json({ message: err.message || "Invalid service record." }); }
});

router.put("/:id", async (req, res) => {
  try {
    if (req.body.status && !allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid service status." });
    }
    const record = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!record) return res.status(404).json({ message: "Service record not found." });
    res.json({ message: "Service record updated successfully.", record });
  } catch (err) { res.status(400).json({ message: err.message || "Update failed." }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const record = await Service.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: "Service record not found." });
    res.json({ message: "Service record deleted successfully." });
  } catch (err) { res.status(400).json({ message: "Delete failed." }); }
});

module.exports = router;
