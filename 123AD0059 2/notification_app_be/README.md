# Notification App Backend

Simple Node.js + Express API for creating and managing notifications. This project uses in-memory storage for learning purposes, so data resets whenever the server restarts.

## Tech Stack

- Node.js
- Express
- dotenv
- cors
- CommonJS modules
- Local reusable `logging_middleware`

## Folder Structure

```text
notification_app_be/
  package.json
  .env.example
  README.md
  src/
    server.js
    app.js
    routes/
      health.routes.js
      notifications.routes.js
    controllers/
      health.controller.js
      notifications.controller.js
    services/
      notifications.service.js
    middleware/
      requestLogger.middleware.js
      error.middleware.js
    utils/
      response.js
```

## Setup Commands

```bash
cd notification_app_be
npm install
cp .env.example .env
```

## Environment Variables

```env
PORT=4000
LOG_API_URL=http://example.com/evaluation-service/logs
ACCESS_TOKEN=replace_with_token
```

Use placeholder values for practice. Do not commit real tokens.

## How To Run

```bash
npm run dev
```

The server runs at:

```text
http://localhost:4000
```

## API Endpoints

### GET /health

Response:

```json
{
  "success": true,
  "message": "notification service is running"
}
```

### POST /api/notifications

Request:

```json
{
  "recipient": "user@example.com",
  "channel": "email",
  "title": "Service Reminder",
  "message": "Your vehicle service is due tomorrow",
  "priority": "high"
}
```

Response:

```json
{
  "success": true,
  "message": "notification created successfully",
  "data": {
    "id": "generated-id",
    "recipient": "user@example.com",
    "channel": "email",
    "title": "Service Reminder",
    "message": "Your vehicle service is due tomorrow",
    "priority": "high",
    "status": "pending",
    "createdAt": "2026-05-09T10:00:00.000Z"
  }
}
```

### GET /api/notifications

Returns all notifications.

Optional filters:

- `status`
- `channel`
- `priority`

Example:

```text
GET /api/notifications?status=pending&channel=email
```

### GET /api/notifications/:id

Returns one notification by ID.

Not found response:

```json
{
  "success": false,
  "message": "notification not found"
}
```

### PATCH /api/notifications/:id/status

Request:

```json
{
  "status": "sent"
}
```

Allowed statuses:

- `pending`
- `sent`
- `failed`
- `cancelled`

### DELETE /api/notifications/:id

Deletes one notification by ID.

## Postman Testing Steps

1. Start the server with `npm run dev`.
2. Send `GET http://localhost:4000/health`.
3. Send `POST http://localhost:4000/api/notifications` with the sample JSON body.
4. Copy the returned `id`.
5. Send `GET http://localhost:4000/api/notifications`.
6. Send `GET http://localhost:4000/api/notifications/:id`.
7. Send `PATCH http://localhost:4000/api/notifications/:id/status` with `{ "status": "sent" }`.
8. Send `DELETE http://localhost:4000/api/notifications/:id`.
9. Send `GET http://localhost:4000/api/notifications/:id` again and confirm it returns 404.

## Storage Note

This project uses an in-memory array instead of a database to keep the learning version simple. The data is temporary and disappears when the server restarts.
