"use strict";

const { Log } = require("../../../logging_middleware");
const { successResponse } = require("../utils/response");

function getHealth(req, res) {
  Log("backend", "info", "controller", "health check completed");

  return successResponse(res, 200, "service is running");
}

module.exports = {
  getHealth,
};
