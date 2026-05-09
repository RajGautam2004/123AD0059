"use strict";

function successResponse(res, statusCode, message, data) {
  const body = {
    success: true,
    message,
  };

  if (data !== undefined) {
    body.data = data;
  }

  return res.status(statusCode).json(body);
}

function errorResponse(res, statusCode, message, details) {
  const body = {
    success: false,
    message,
  };

  if (details !== undefined) {
    body.details = details;
  }

  return res.status(statusCode).json(body);
}

module.exports = {
  successResponse,
  errorResponse,
};
