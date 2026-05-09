# Vehicle Maintenance Scheduler

Express backend for selecting the best vehicle maintenance tasks for each depot using the 0/1 knapsack algorithm.

## Tech Stack

- Node.js
- Express
- CORS
- dotenv
- Built-in `fetch`
- Local reusable `logging_middleware` package

No database is used because depots and vehicle tasks come from external APIs.

## Folder Structure

```text
vehicle_maintenance_scheduler/
  package.json
  .env.example
  README.md
  src/
    server.js
    app.js
    routes/
      schedule.routes.js
      health.routes.js
    controllers/
      schedule.controller.js
      health.controller.js
    services/
      externalApi.service.js
      scheduler.service.js
    middleware/
      error.middleware.js
      requestLogger.middleware.js
    utils/
      response.js
```

## Setup

```bash
cd vehicle_maintenance_scheduler
npm install
cp .env.example .env
```

Update `.env` with the real external API URLs and token.

## Environment Variables

```env
PORT=3000
LOG_API_URL=http://example.com/evaluation-service/logs
DEPOTS_API_URL=http://example.com/evaluation-service/depots
VEHICLES_API_URL=http://example.com/evaluation-service/vehicles
ACCESS_TOKEN=uZySAT
```

## Run

```bash
npm start
```

The app starts on `http://localhost:3000` unless `PORT` is changed.

## API Endpoints

### GET /health

Sample response:

```json
{
  "success": true,
  "message": "service is running"
}
```

### GET /api/schedule

Fetches depot and vehicle data from external APIs, runs the scheduler, and returns the best selected tasks for each depot.

Sample response:

```json
{
  "success": true,
  "message": "schedule generated successfully",
  "data": [
    {
      "depotId": 1,
      "mechanicHours": 60,
      "usedHours": 58,
      "remainingHours": 2,
      "totalImpact": 95,
      "selectedTasks": [
        {
          "taskId": "abc",
          "duration": 5,
          "impact": 9
        }
      ]
    }
  ]
}
```

## Algorithm Explanation

Each vehicle task has:

- `Duration`: how many mechanic-hours it consumes
- `Impact`: how valuable it is

Each depot has:

- `MechanicHours`: the maximum available mechanic-hours

This maps directly to 0/1 knapsack:

- weight = task duration
- value = task impact
- capacity = depot mechanic-hours

The scheduler builds a DP table where `dp[i][w]` means the best impact possible using the first `i` tasks with `w` available hours. After filling the table, it backtracks to find which tasks were selected.

Tie-breaking:

- If two schedules have the same impact, the one using fewer hours is preferred.
- If impact and used hours are both tied, earlier task order is kept.

## Complexity

Let:

- `n` = number of vehicle tasks
- `c` = depot mechanic-hour capacity
- `d` = number of depots

Time complexity: `O(d * n * c)`

Space complexity: `O(n * c)`

## Postman Testing

1. Start the server with `npm start`.
2. Create a `GET` request to `http://localhost:3000/health`.
3. Create a `GET` request to `http://localhost:3000/api/schedule`.
4. Confirm `.env` has valid `DEPOTS_API_URL`, `VEHICLES_API_URL`, `LOG_API_URL`, and `ACCESS_TOKEN`.
5. For protected external APIs, make sure the token is accepted by those services.

No request body is needed for either endpoint.
