"use strict";

const { Log } = require("../../../logging_middleware");

function createConfigError(message) {
  const error = new Error(message);
  error.isConfigError = true;
  return error;
}

function createExternalApiError(message, status, data) {
  const error = new Error(message);
  error.isExternalApiError = true;
  error.status = status;
  error.data = data;
  return error;
}

async function parseJson(response) {
  try {
    return await response.json();
  } catch (error) {
    throw createExternalApiError("external API returned invalid JSON", response.status);
  }
}

async function fetchFromProtectedApi(url, resourceName) {
  if (!url || !process.env.ACCESS_TOKEN) {
    await Log("backend", "error", "config", `${resourceName} API configuration is missing`);
    throw createConfigError(`${resourceName} API configuration is missing`);
  }

  await Log("backend", "info", "service", `fetching ${resourceName} data`);

  let response;

  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
      },
    });
  } catch (error) {
    await Log("backend", "error", "service", `${resourceName} API network error`);
    throw createExternalApiError(`${resourceName} API network error`);
  }

  const data = await parseJson(response);

  if (!response.ok) {
    await Log("backend", "error", "service", `${resourceName} API returned ${response.status}`);
    throw createExternalApiError(
      `${resourceName} API request failed`,
      response.status,
      data
    );
  }

  await Log("backend", "info", "service", `${resourceName} data fetched successfully`);

  return data;
}

function requireArray(data, key, resourceName) {
  if (!data || !Array.isArray(data[key])) {
    throw createExternalApiError(`${resourceName} response is not in the expected format`);
  }

  return data[key];
}

async function fetchDepots() {
  const data = await fetchFromProtectedApi(process.env.DEPOTS_API_URL, "depots");
  return requireArray(data, "depots", "depots");
}

async function fetchVehicles() {
  const data = await fetchFromProtectedApi(process.env.VEHICLES_API_URL, "vehicles");
  return requireArray(data, "vehicles", "vehicles");
}

module.exports = {
  fetchFromProtectedApi,
  fetchDepots,
  fetchVehicles,
};
