"use strict";

const express = require("express");
const { Log } = require("../../../logging_middleware");
const {
  createNotificationHandler,
  listNotificationsHandler,
  getNotificationHandler,
  updateStatusHandler,
  deleteNotificationHandler,
} = require("../controllers/notifications.controller");

const router = express.Router();

router.post("/", async (req, res, next) => {
  await Log("backend", "info", "route", "request received");
  return createNotificationHandler(req, res, next);
});

router.get("/", async (req, res, next) => {
  await Log("backend", "info", "route", "request received");
  return listNotificationsHandler(req, res, next);
});

router.get("/:id", async (req, res, next) => {
  await Log("backend", "info", "route", "request received");
  return getNotificationHandler(req, res, next);
});

router.patch("/:id/status", async (req, res, next) => {
  await Log("backend", "info", "route", "request received");
  return updateStatusHandler(req, res, next);
});

router.delete("/:id", async (req, res, next) => {
  await Log("backend", "info", "route", "request received");
  return deleteNotificationHandler(req, res, next);
});

module.exports = router;
