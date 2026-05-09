"use strict";

const express = require("express");
const { Log } = require("../../../logging_middleware");
const { getHealth } = require("../controllers/health.controller");

const router = express.Router();

router.get("/", async (req, res, next) => {
  await Log("backend", "info", "route", "request received");
  return getHealth(req, res, next);
});

module.exports = router;
