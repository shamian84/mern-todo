
// server/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const compression = require("compression");
const rateLimit = require("express-rate-limit");

dotenv.config();

const { logger, morganMiddleware } = require("./logger");

const app = express();

// Basic middlewares
app.use(helmet()); // security headers
app.use(compression()); // gzip responses
app.use(cors());
app.use(express.json());
app.use(morganMiddleware); // access logs to file

// Rate limiting - tune these values to your needs
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res
      .status(429)
      .json({ error: "Too many requests, please try again later." });
  },
});
app.use(limiter);

// Routes
const todosRouter = require("./routes/todos");
app.use("/api/todos", todosRouter);

// health route
app.get("/health", (req, res) => res.json({ status: "ok" }));

// centralized error handler (must be after routes)
app.use((err, req, res, next) => {
  // Log full error server-side
  logger.error("Unhandled error: %o", {
    message: err.message,
    stack: err.stack,
  });

  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
});

// Start DB + server
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  logger.error("MONGO_URI not defined in env");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI, { dbName: process.env.DB_NAME || undefined })
  .then(() => {
    logger.info("Connected to MongoDB");
    app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    logger.error("MongoDB connection error: %o", err);
    process.exit(1);
  });

// handle graceful shutdown
process.on("SIGINT", async () => {
  logger.info("SIGINT received: closing MongoDB connection");
  await mongoose.disconnect();
  process.exit();
});
