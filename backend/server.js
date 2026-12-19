require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const serviceRoutes = require("./routes/serviceRoutes");

const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : "http://localhost:5173"
}));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok", message: "Vehicle Service API is running" }));
app.use("/api/services", serviceRoutes);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch(err => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
