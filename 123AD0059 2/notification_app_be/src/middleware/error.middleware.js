"use strict";

const { Log } = require("../../../logging_middleware");
const { sendError } = require("../utils/response");

async function errorMiddleware(error, req, res, next) {
  const message = error.message || "unknown error";

  await Log("backend", "error", "handler", `unexpected error: ${message}`);

  return sendError(res, 500, "internal server error");
}

module.exports = errorMiddleware;
