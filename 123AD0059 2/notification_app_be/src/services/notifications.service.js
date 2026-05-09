"use strict";

const crypto = require("crypto");
const { Log } = require("../../../logging_middleware");

const notifications = [];

function createId() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function createNotification(payload) {
  await Log("backend", "info", "service", "notification creation started");

  const notification = {
    id: createId(),
    recipient: payload.recipient,
    channel: payload.channel,
    title: payload.title,
    message: payload.message,
    priority: payload.priority || "medium",
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  notifications.push(notification);

  await Log("backend", "info", "service", "notification created");

  return notification;
}

async function listNotifications(filters) {
  await Log("backend", "debug", "service", "listing notifications");

  return notifications.filter((notification) => {
    if (filters.status && notification.status !== filters.status) {
      return false;
    }

    if (filters.channel && notification.channel !== filters.channel) {
      return false;
    }

    if (filters.priority && notification.priority !== filters.priority) {
      return false;
    }

    return true;
  });
}

async function getNotificationById(id) {
  await Log("backend", "debug", "service", "finding notification by id");

  return notifications.find((notification) => notification.id === id) || null;
}

async function updateNotificationStatus(id, status) {
  const notification = await getNotificationById(id);

  if (!notification) {
    await Log("backend", "warn", "service", "notification not found");
    return null;
  }

  notification.status = status;
  notification.updatedAt = new Date().toISOString();

  await Log("backend", "info", "service", "status updated");

  return notification;
}

async function deleteNotification(id) {
  const index = notifications.findIndex((notification) => notification.id === id);

  if (index === -1) {
    await Log("backend", "warn", "service", "notification not found");
    return null;
  }

  const deleted = notifications.splice(index, 1)[0];

  await Log("backend", "info", "service", "notification deleted");

  return deleted;
}

module.exports = {
  createNotification,
  listNotifications,
  getNotificationById,
  updateNotificationStatus,
  deleteNotification,
};
