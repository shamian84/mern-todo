// server/logger.js
const fs = require("fs");
const path = require("path");
const { createLogger, format, transports } = require("winston");
const morgan = require("morgan");
const rfs = require("rotating-file-stream");

// ensure logs directory exists
const logDir = path.join(__dirname, "logs");
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);

// create a rotating write stream for morgan (daily)
const accessLogStream = rfs.createStream("access.log", {
  interval: "1d", // rotate daily
  path: logDir,
});

// configure winston logger
const logger = createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.splat(),
    format.json()
  ),
  transports: [
    new transports.File({
      filename: path.join(logDir, "error.log"),
      level: "error",
    }),
    new transports.File({ filename: path.join(logDir, "combined.log") }),
  ],
  exitOnError: false,
});

// Console transport in non-production for readability
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new transports.Console({
      format: format.combine(format.colorize(), format.simple()),
    })
  );
}

// Morgan middleware that logs to winston via stream
const morganMiddleware = morgan(
  // log format: method url status response-time - res[content-length]
  ":method :url :status :res[content-length] - :response-time ms",
  { stream: accessLogStream } // writes to rotating file
);

module.exports = { logger, morganMiddleware };
