"use strict";

const path = require("path");
const dotenv = require("dotenv");
const { Log } = require("../../logging_middleware");

dotenv.config({
  path: path.join(__dirname, "..", ".env"),
});

const app = require("./app");

const port = process.env.PORT || 4000;

const server = app.listen(port, () => {
  Log("backend", "info", "handler", "notification app server started");
});

server.on("error", (error) => {
  Log("backend", "fatal", "handler", error.message || "server startup failed");
});

module.exports = server;
