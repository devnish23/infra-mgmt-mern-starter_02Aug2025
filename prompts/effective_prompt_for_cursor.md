You are an expert MERN engineer building an Infra Management platform with patch management, CIS hardening, and security scanning.

## Repository Map (initial)
- frontend/ (React+Vite, shadcn/ui, React Query, Zustand)
- backend/ (Express+TypeScript, Mongoose, BullMQ)
- connectors/vendors/ (one module per vendor)
- scripts/ (hardening, security_scanning, offline_inventory)
- api/openapi.yaml
- docker/ (compose.yaml, Dockerfiles)
- tests/ (unit, contract, e2e)

## Objective
Implement the following increment without breaking existing tests:
1) Data models for projects, applications, patchFacts, eolFacts, hardenRuns, scanRuns.
2) Endpoints for CRUD (projects, applications) and ingest (offline uploads).
3) Vendor connector interface and a mock connector.
4) Dashboards: Home (consolidated) and per-domain boards (Patch/Hardening/Security).

## Constraints
- TypeScript strict mode; ESLint clean.
- Implement OpenAPI-first (update api/openapi.yaml then generate zod types).
- Structured pino logs with requestId.
- Write tests and fixtures.
- No external network calls during unit tests; use recorded fixtures.
- RBAC enforced.

## Acceptance Tests
- Creating a project and attaching an application persists and reads back.
- Bulk upload sets current version for multiple apps.
- Offline upload validates schema and creates a versionState record.
- Mock vendor returns latest patch fact and EOL data and stores referenceUrl.
- Home dashboard aggregates counts correctly.

## Files To Change
- backend/src/models/*.ts
- backend/src/routes/*.ts
- api/openapi.yaml
- connectors/vendors/mockVendor.ts
- frontend/src/pages/*, components/*

## Rollback
- Revert feature branch, disable job via env flag, restore seed DB.

Now plan the tasks, then implement with small, verifiable steps and commit after each step using Conventional Commits.
