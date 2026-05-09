"use strict";

const { Log } = require("../../../logging_middleware");
const { fetchDepots, fetchVehicles } = require("../services/externalApi.service");
const { generateSchedule } = require("../services/scheduler.service");
const { successResponse, errorResponse } = require("../utils/response");

async function getSchedule(req, res) {
  try {
    await Log("backend", "info", "route", "schedule request received");

    const depots = await fetchDepots();
    const vehicles = await fetchVehicles();
    const schedule = generateSchedule(depots, vehicles);

    await Log("backend", "info", "service", "schedule generated successfully");

    return successResponse(
      res,
      200,
      "schedule generated successfully",
      schedule
    );
  } catch (error) {
    if (error.isExternalApiError) {
      await Log("backend", "error", "controller", "external scheduling data fetch failed");

      return errorResponse(
        res,
        502,
        "failed to fetch required scheduling data"
      );
    }

    await Log("backend", "error", "controller", error.message || "schedule generation failed");

    return errorResponse(res, 500, "internal server error");
  }
}

module.exports = {
  getSchedule,
};
