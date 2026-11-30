# Vijay Module 2 — Audit & Telemetry Collector

## Architecture Overview
The Vijay Platform - Audit & Telemetry Collector (Vijay Module 2) runs on Port 9200, backed by TimescaleDB for persistent time-series storage and securing telemetry ingest via HMAC Header authentication.

## Environment Variables
- `PORT=9200`
- `DB_ENGINE=timescaledb`
- `AUTH_MODE=hmac`

## Endpoints
- `POST /audit/events` - Ingest audit logs and telemetry events
- `GET /audit/health` - Check the health status of the Audit & Telemetry service
