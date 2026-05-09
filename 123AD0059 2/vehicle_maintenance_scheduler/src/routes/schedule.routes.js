"use strict";

const express = require("express");
const { Log } = require("../../../logging_middleware");
const { getSchedule } = require("../controllers/schedule.controller");

const router = express.Router();

router.get("/", (req, res, next) => {
  Log("backend", "info", "route", "schedule route reached");
  next();
}, getSchedule);

module.exports = router;
