"use strict";

const { Log } = require("../../../logging_middleware");

function requestLogger(req, res, next) {
  Log(
    "backend",
    "info",
    "middleware",
    `${req.method} ${req.originalUrl} request received`
  );

  next();
}

module.exports = requestLogger;
