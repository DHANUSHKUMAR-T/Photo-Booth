const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// Serve uploaded images (optional)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
const uploadRoutes = require("./routes/upload");
const mailRoutes = require("./routes/mail");

app.use("/api/upload", uploadRoutes);
app.use("/api/mail", mailRoutes);

// Root → frontend entry
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
