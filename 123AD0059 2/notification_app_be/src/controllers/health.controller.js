"use strict";

const { Log } = require("../../../logging_middleware");
const { sendSuccess } = require("../utils/response");

async function getHealth(req, res, next) {
  try {
    await Log("backend", "info", "controller", "health check requested");

    return sendSuccess(res, 200, "notification service is running");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getHealth,
};
