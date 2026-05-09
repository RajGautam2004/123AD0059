"use strict";

const { Log } = require("../../../logging_middleware");
const { errorResponse } = require("../utils/response");

function errorMiddleware(error, req, res, next) {
  Log("backend", "error", "handler", error.message || "unhandled error");

  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 ? "internal server error" : error.message;

  return errorResponse(res, statusCode, message);
}

module.exports = errorMiddleware;
