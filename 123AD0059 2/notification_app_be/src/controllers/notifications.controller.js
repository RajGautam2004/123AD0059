"use strict";

const { Log } = require("../../../logging_middleware");
const {
  createNotification,
  listNotifications,
  getNotificationById,
  updateNotificationStatus,
  deleteNotification,
} = require("../services/notifications.service");
const { sendSuccess, sendError } = require("../utils/response");

const allowedChannels = new Set(["email", "sms", "push"]);
const allowedPriorities = new Set(["low", "medium", "high"]);
const allowedStatuses = new Set(["pending", "sent", "failed", "cancelled"]);

function validateCreatePayload(payload) {
  const errors = [];

  if (!payload.recipient) {
    errors.push("recipient is required");
  }

  if (!payload.channel) {
    errors.push("channel is required");
  } else if (!allowedChannels.has(payload.channel)) {
    errors.push("channel must be one of: email, sms, push");
  }

  if (!payload.title) {
    errors.push("title is required");
  }

  if (!payload.message) {
    errors.push("message is required");
  }

  if (payload.priority && !allowedPriorities.has(payload.priority)) {
    errors.push("priority must be one of: low, medium, high");
  }

  return errors;
}

async function createNotificationHandler(req, res, next) {
  try {
    await Log("backend", "info", "controller", "notification creation started");

    const validationErrors = validateCreatePayload(req.body);

    if (validationErrors.length > 0) {
      await Log("backend", "warn", "controller", "validation failed");
      return sendError(res, 400, "validation failed", validationErrors);
    }

    const notification = await createNotification(req.body);

    return sendSuccess(
      res,
      201,
      "notification created successfully",
      notification
    );
  } catch (error) {
    return next(error);
  }
}

async function listNotificationsHandler(req, res, next) {
  try {
    await Log("backend", "info", "controller", "notification list requested");

    const filters = {
      status: req.query.status,
      channel: req.query.channel,
      priority: req.query.priority,
    };

    const notifications = await listNotifications(filters);

    return sendSuccess(
      res,
      200,
      "notifications fetched successfully",
      notifications
    );
  } catch (error) {
    return next(error);
  }
}

async function getNotificationHandler(req, res, next) {
  try {
    await Log("backend", "info", "controller", "single notification requested");

    const notification = await getNotificationById(req.params.id);

    if (!notification) {
      await Log("backend", "warn", "controller", "notification not found");
      return sendError(res, 404, "notification not found");
    }

    return sendSuccess(
      res,
      200,
      "notification fetched successfully",
      notification
    );
  } catch (error) {
    return next(error);
  }
}

async function updateStatusHandler(req, res, next) {
  try {
    await Log("backend", "info", "controller", "status update requested");

    const { status } = req.body;

    if (!allowedStatuses.has(status)) {
      await Log("backend", "warn", "controller", "validation failed");
      return sendError(
        res,
        400,
        "invalid status",
        ["status must be one of: pending, sent, failed, cancelled"]
      );
    }

    const notification = await updateNotificationStatus(req.params.id, status);

    if (!notification) {
      await Log("backend", "warn", "controller", "notification not found");
      return sendError(res, 404, "notification not found");
    }

    return sendSuccess(
      res,
      200,
      "notification status updated successfully",
      notification
    );
  } catch (error) {
    return next(error);
  }
}

async function deleteNotificationHandler(req, res, next) {
  try {
    await Log("backend", "info", "controller", "delete notification requested");

    const deleted = await deleteNotification(req.params.id);

    if (!deleted) {
      await Log("backend", "warn", "controller", "notification not found");
      return sendError(res, 404, "notification not found");
    }

    return sendSuccess(res, 200, "notification deleted successfully", deleted);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createNotificationHandler,
  listNotificationsHandler,
  getNotificationHandler,
  updateStatusHandler,
  deleteNotificationHandler,
};
