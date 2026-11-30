# Vijay Notification Dispatcher

## Architecture Overview
Vijay Module 1 — Notification Dispatcher handles real-time outbound notifications across channels. It runs on Port 8100, utilizes RabbitMQ for asynchronous message queuing, and secures communication with OAuth2 Client Credentials authentication.

## Environment Variables
- `PORT=8100`
- `QUEUE_ENGINE=rabbitmq`
- `AUTH_MODE=oauth2-client-credentials`

## Endpoints
- `POST /notify/email` - Dispatch an email notification asynchronously via RabbitMQ
- `GET /notify/status` - Retrieve notification dispatch status and queue health
