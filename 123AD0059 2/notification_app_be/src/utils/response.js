"use strict";

function sendSuccess(res, statusCode, message, data) {
  const responseBody = {
    success: true,
    message,
  };

  if (data !== undefined) {
    responseBody.data = data;
  }

  return res.status(statusCode).json(responseBody);
}

function sendError(res, statusCode, message, details) {
  const responseBody = {
    success: false,
    message,
  };

  if (details !== undefined) {
    responseBody.details = details;
  }

  return res.status(statusCode).json(responseBody);
}

module.exports = {
  sendSuccess,
  sendError,
};
