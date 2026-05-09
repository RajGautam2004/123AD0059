"use strict";

const { Log } = require("../../../logging_middleware");

function toNumber(value) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function normalizeVehicles(vehicles) {
  Log("backend", "info", "service", "normalizing vehicle tasks");

  if (!Array.isArray(vehicles)) {
    return [];
  }

  return vehicles
    .map((vehicle) => {
      const duration = toNumber(vehicle.Duration);
      const impact = toNumber(vehicle.Impact);

      return {
        taskId: vehicle.TaskID,
        duration,
        impact,
      };
    })
    .filter((task) => {
      return (
        task.taskId &&
        task.duration !== null &&
        task.duration > 0 &&
        task.impact !== null
      );
    });
}

function emptyDepotSchedule(capacity) {
  return {
    usedHours: 0,
    remainingHours: Math.max(0, capacity),
    totalImpact: 0,
    selectedTasks: [],
  };
}

function findBestCapacity(dp, taskCount, capacity) {
  let bestCapacity = 0;
  let bestImpact = dp[taskCount][0];

  for (let hours = 1; hours <= capacity; hours += 1) {
    const impact = dp[taskCount][hours];

    if (impact > bestImpact) {
      bestImpact = impact;
      bestCapacity = hours;
    }
  }

  return bestCapacity;
}

function optimizeForDepot(vehicles, capacity) {
  const availableHours = Math.floor(toNumber(capacity) || 0);

  if (availableHours <= 0 || vehicles.length === 0) {
    return emptyDepotSchedule(availableHours);
  }

  Log("backend", "info", "service", "running knapsack optimization");

  const taskCount = vehicles.length;
  const dp = Array.from({ length: taskCount + 1 }, () =>
    Array(availableHours + 1).fill(0)
  );

  for (let i = 1; i <= taskCount; i += 1) {
    const task = vehicles[i - 1];

    for (let hours = 0; hours <= availableHours; hours += 1) {
      const withoutTask = dp[i - 1][hours];
      let withTask = -Infinity;

      if (task.duration <= hours) {
        withTask = dp[i - 1][hours - task.duration] + task.impact;
      }

      dp[i][hours] = withTask > withoutTask ? withTask : withoutTask;
    }
  }

  const bestCapacity = findBestCapacity(dp, taskCount, availableHours);
  const selectedTasks = [];
  let remainingCapacity = bestCapacity;

  for (let i = taskCount; i > 0; i -= 1) {
    if (dp[i][remainingCapacity] === dp[i - 1][remainingCapacity]) {
      continue;
    }

    const task = vehicles[i - 1];
    selectedTasks.unshift(task);
    remainingCapacity -= task.duration;
  }

  const usedHours = selectedTasks.reduce((sum, task) => sum + task.duration, 0);
  const totalImpact = selectedTasks.reduce((sum, task) => sum + task.impact, 0);

  return {
    usedHours,
    remainingHours: availableHours - usedHours,
    totalImpact,
    selectedTasks,
  };
}

function normalizeDepotCapacity(depot) {
  const capacity = toNumber(depot.MechanicHours);
  return capacity && capacity > 0 ? Math.floor(capacity) : 0;
}

function generateSchedule(depots, vehicles) {
  Log("backend", "info", "service", "generating depot schedules");

  const validVehicles = normalizeVehicles(vehicles);

  return depots.map((depot) => {
    const mechanicHours = normalizeDepotCapacity(depot);
    const optimized = optimizeForDepot(validVehicles, mechanicHours);

    return {
      depotId: depot.ID,
      mechanicHours,
      usedHours: optimized.usedHours,
      remainingHours: optimized.remainingHours,
      totalImpact: optimized.totalImpact,
      selectedTasks: optimized.selectedTasks,
    };
  });
}

module.exports = {
  normalizeVehicles,
  generateSchedule,
  optimizeForDepot,
};
