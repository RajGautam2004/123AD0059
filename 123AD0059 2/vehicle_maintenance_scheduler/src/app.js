"use strict";

const express = require("express");
const cors = require("cors");
const healthRoutes = require("./routes/health.routes");
const scheduleRoutes = require("./routes/schedule.routes");
const requestLogger = require("./middleware/requestLogger.middleware");
const errorMiddleware = require("./middleware/error.middleware");
const { errorResponse } = require("./utils/response");

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use("/health", healthRoutes);
app.use("/api/schedule", scheduleRoutes);

app.use((req, res) => {
  return errorResponse(res, 404, "route not found");
});

app.use(errorMiddleware);

module.exports = app;
