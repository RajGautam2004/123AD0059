"use strict";

const allowedStacks = new Set(["backend", "frontend"]);

const allowedLevels = new Set(["debug", "info", "warn", "error", "fatal"]);

const backendPackages = new Set([
  "cache",
  "controller",
  "cron_job",
  "db",
  "domain",
  "handler",
  "repository",
  "route",
  "service",
]);

const frontendPackages = new Set([
  "api",
  "component",
  "hook",
  "page",
  "state",
  "style",
]);

const sharedPackages = new Set(["auth", "config", "middleware", "utils"]);

function packageAllowedForStack(stack, packageName) {
  if (sharedPackages.has(packageName)) {
    return true;
  }

  if (stack === "backend") {
    return backendPackages.has(packageName);
  }

  if (stack === "frontend") {
    return frontendPackages.has(packageName);
  }

  return false;
}

function validateLogInput(stack, level, packageName, message) {
  const errors = [];

  if (!allowedStacks.has(stack)) {
    errors.push("stack must be one of: backend, frontend");
  }

  if (!allowedLevels.has(level)) {
    errors.push("level must be one of: debug, info, warn, error, fatal");
  }

  if (typeof packageName !== "string" || packageName.trim() === "") {
    errors.push("package must be a non-empty string");
  } else if (allowedStacks.has(stack) && !packageAllowedForStack(stack, packageName)) {
    errors.push(`package '${packageName}' is not allowed for stack '${stack}'`);
  }

  if (typeof message !== "string" || message.trim() === "") {
    errors.push("message must be a non-empty string");
  }

  return errors;
}

async function readJsonSafely(response) {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
}

async function Log(stack, level, packageName, message) {
  try {
    const errors = validateLogInput(stack, level, packageName, message);

    if (errors.length > 0) {
      return {
        success: false,
        reason: "validation_failed",
        errors,
      };
    }

    if (!process.env.LOG_API_URL || !process.env.ACCESS_TOKEN) {
      return {
        success: false,
        reason: "missing_config",
      };
    }

    const response = await fetch(process.env.LOG_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        stack,
        level,
        package: packageName,
        message,
      }),
    });

    const responseData = await readJsonSafely(response);

    if (response.ok) {
      return {
        success: true,
        data: responseData,
      };
    }

    return {
      success: false,
      reason: "log_api_failed",
      status: response.status,
      data: responseData,
    };
  } catch (error) {
    return {
      success: false,
      reason: "network_error",
      message: error.message,
    };
  }
}

module.exports = { Log };
