const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, ".env"),
  override: true,
});
const express = require("express");
const cors = require("cors");
const novelRoutes = require("./routes/novelRoutes");
const bookRoutes = require("./routes/bookRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : "*";

app.use(
  cors({
    origin: corsOrigins,
  })
);
app.use(express.json());

// Basic API request logger
app.use((req, res, next) => {
  console.log(`[API] ${req.method} ${req.originalUrl}`);
  next();
});

app.get("/", (req, res) => {
  res.status(200).json({ message: "Novel Listing API is running" });
});

app.use("/api/novels", novelRoutes);
app.use("/api/books", bookRoutes);

// Basic route not found handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Basic error handler
app.use((err, req, res, next) => {
  console.error("[ERROR]", err.message);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
