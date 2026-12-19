const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema({
  customerName: { type: String, required: true, trim: true },
  vehicleNumber: { type: String, required: true, trim: true, uppercase: true },
  vehicleModel: { type: String, required: true, trim: true },
  serviceDate: { type: Date, required: true },
  serviceType: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending"
  }
}, { timestamps: true });

module.exports = mongoose.model("Service", serviceSchema);
