"use strict";

const path = require("path");
const dotenv = require("dotenv");
const { Log } = require("../../logging_middleware");

dotenv.config({
  path: path.join(__dirname, "..", ".env"),
});

const app = require("./app");

const port = process.env.PORT || 3000;

const server = app.listen(port, () => {
  Log("backend", "info", "config", "server started successfully");
});

server.on("error", (error) => {
  Log("backend", "fatal", "config", error.message || "server failed to start");
});

module.exports = server;
