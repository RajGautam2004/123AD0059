# logging-middleware

Reusable logging helper for backend and frontend services. It sends structured log events to the logging API configured through environment variables.

## Import

```javascript
const { Log } = require("../logging_middleware");
```

From the scheduler app files under `vehicle_maintenance_scheduler/src`, use:

```javascript
const { Log } = require("../../logging_middleware");
```

## Function

```javascript
Log(stack, level, packageName, message);
```

The function is asynchronous and never throws. It returns a result object describing whether the log request succeeded.

## Allowed Values

Stacks:

- `backend`
- `frontend`

Levels:

- `debug`
- `info`
- `warn`
- `error`
- `fatal`

Backend-only package values:

- `cache`
- `controller`
- `cron_job`
- `db`
- `domain`
- `handler`
- `repository`
- `route`
- `service`

Frontend-only package values:

- `api`
- `component`
- `hook`
- `page`
- `state`
- `style`

Shared package values:

- `auth`
- `config`
- `middleware`
- `utils`

## Required Environment Variables

```env
LOG_API_URL=http://example.com/evaluation-service/logs
ACCESS_TOKEN=replace_with_token
```

## Example Usage

```javascript
const { Log } = require("./logging_middleware");

async function example() {
  await Log("backend", "info", "service", "schedule generated successfully");
}
```
