# Notification System Design

## 1. Objective

Design a notification platform that can send and display messages such as announcements, results, reminders, and updates to users through in-app notifications and optional email delivery.

The system should support reliable delivery, fast reads, clear APIs, and scalable background processing.

## 2. Functional Requirements

- Create notifications for one user, selected users, or all users.
- Show unread and recent notifications to a user.
- Mark one notification as read.
- Mark all notifications as read.
- Count unread notifications.
- Send real-time updates when a user is online.
- Support notification categories such as event, result, placement, alert, or general.
- Track delivery state for channels such as in-app and email.

## 3. Non-Functional Requirements

- Low latency for reading recent notifications.
- High write throughput during bulk sends.
- Reliable retries for temporary email or push failures.
- Clear audit trail for created, delivered, failed, and read events.
- Horizontal scalability for API and worker services.
- Secure access so users can only read their own notifications.

## 4. High-Level Architecture

```text
Client App
   |
   | REST / WebSocket
   v
Notification API
   |
   | writes notification records
   v
Notification Database
   |
   | enqueue delivery jobs
   v
Message Queue
   |
   | consumed by workers
   v
Email / Push / WebSocket Workers
```

## 5. Main Components

Notification API:

- Accepts create, read, update, and count requests.
- Validates request payloads.
- Stores notifications.
- Publishes delivery jobs.

Notification Database:

- Stores notification content, user ownership, status, timestamps, and metadata.
- Supports indexes for common read patterns.

Message Queue:

- Buffers background work.
- Allows retry and rate control.
- Prevents slow external services from blocking API requests.

Worker Service:

- Sends email or push messages.
- Updates delivery status.
- Retries temporary failures.

Real-Time Gateway:

- Keeps WebSocket connections for online users.
- Sends new notification events instantly.

## 6. Notification Flow

1. An admin or internal service creates a notification request.
2. The API validates the request.
3. The API writes notification records to the database.
4. The API publishes delivery jobs to the queue.
5. Workers process jobs asynchronously.
6. If a user is online, the real-time gateway pushes the notification.
7. The user reads the notification through the REST API.
8. The user can mark notifications as read.

## 7. API Design

### Create Notification

```http
POST /api/notifications
```

Request:

```json
{
  "userIds": ["101", "102"],
  "type": "event",
  "title": "Schedule update",
  "message": "The session time has changed.",
  "channels": ["in_app", "email"],
  "metadata": {
    "source": "admin_panel"
  }
}
```

Response:

```json
{
  "success": true,
  "message": "notification accepted",
  "data": {
    "batchId": "batch_123"
  }
}
```

### Get Notifications

```http
GET /api/notifications?limit=20&cursor=cursor_value
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "noti_123",
      "type": "event",
      "title": "Schedule update",
      "message": "The session time has changed.",
      "isRead": false,
      "createdAt": "2026-05-09T10:00:00.000Z"
    }
  ],
  "nextCursor": "cursor_value"
}
```

### Mark One Notification As Read

```http
PATCH /api/notifications/:id/read
```

Response:

```json
{
  "success": true,
  "message": "notification marked as read"
}
```

### Mark All As Read

```http
PATCH /api/notifications/read-all
```

Response:

```json
{
  "success": true,
  "message": "all notifications marked as read"
}
```

### Unread Count

```http
GET /api/notifications/unread-count
```

Response:

```json
{
  "success": true,
  "data": {
    "count": 7
  }
}
```

## 8. Database Schema Conceptually

Users:

- id
- name
- email
- createdAt

Notifications:

- id
- userId
- batchId
- type
- title
- message
- isRead
- priority
- metadata
- createdAt
- readAt

DeliveryAttempts:

- id
- notificationId
- channel
- status
- attemptCount
- lastError
- createdAt
- updatedAt

Useful indexes:

- `(userId, isRead, createdAt DESC)` for unread notification reads.
- `(userId, createdAt DESC)` for recent notification feeds.
- `(batchId)` for tracking bulk sends.
- `(status, updatedAt)` for retry workers.

## 9. Retry Mechanism

Workers should retry temporary failures such as timeouts, rate limits, or external service errors.

Recommended approach:

- Use a message queue with retry support.
- Retry with exponential backoff.
- Keep a maximum attempt count.
- Move permanently failed jobs to a dead-letter queue.
- Store the final failure reason for debugging.

Example policy:

- Attempt 1: immediate.
- Attempt 2: after 30 seconds.
- Attempt 3: after 2 minutes.
- Attempt 4: after 10 minutes.
- After final failure: mark as failed and move to dead-letter storage.

## 10. Rate Limiting

Rate limiting protects the system and downstream services.

API limits:

- Limit notification creation requests per admin or service.
- Limit read requests per user if traffic spikes.

Worker limits:

- Limit email sends per second.
- Use queue concurrency controls.
- Respect provider-specific rate limits.

## 11. Failure Handling

API failure:

- Return a proper error response.
- Do not create partial data if validation fails.

Database failure:

- Return a server error.
- Log the failure.
- Allow clients to retry safely.

Queue failure:

- If the notification is stored but queue publish fails, a recovery job can scan for unsent notifications and enqueue them later.

Worker failure:

- Retry temporary errors.
- Mark permanent errors as failed.
- Store error details for operations review.

Real-time failure:

- If the user is offline, keep the notification in the database.
- The client can fetch missed notifications on the next page load.

## 12. Scalability Considerations

- Keep API servers stateless so more instances can be added.
- Use cursor pagination instead of large offset pagination.
- Cache unread counts for short periods.
- Use bulk inserts for large notification campaigns.
- Process delivery through workers instead of the main API thread.
- Partition or shard notification data by user ID when volume grows.
- Archive or expire old notifications based on product requirements.

## 13. Security Considerations

- Require authentication for all user-facing notification APIs.
- Authorize each request so users only access their own notifications.
- Validate all input fields.
- Avoid storing sensitive secrets in notification metadata.
- Use HTTPS for all traffic.
- Protect service-to-service calls with tokens.
- Log security-relevant failures without exposing private data.
