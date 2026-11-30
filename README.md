# Vijay Order & Checkout API

## Architecture Overview
The Vijay Platform - Order & Checkout API runs on port 4000, backed by PostgreSQL for persistence and integrating with Stripe Webhooks for payment processing events.

## Environment Variables
- `PORT=4000`
- `DB_ENGINE=postgres`
- `AUTH_MODE=jwt`

## Endpoints
- `POST /orders` - Create a new order and initiate checkout
- `GET /orders/:id` - Retrieve order details by ID
