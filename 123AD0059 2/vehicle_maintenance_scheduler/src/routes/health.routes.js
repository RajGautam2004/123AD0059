"use strict";

const express = require("express");
const { Log } = require("../../../logging_middleware");
const { getHealth } = require("../controllers/health.controller");

const router = express.Router();

router.get("/", (req, res, next) => {
  Log("backend", "info", "route", "health route reached");
  next();
}, getHealth);

module.exports = router;
