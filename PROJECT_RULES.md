# Infra Management MERN – Project Rules

**Last updated:** 2025-08-02

These rules guide autonomous development in Cursor (or any AI pair-programmer), enforce consistent quality, and enable automated logging, fixes, and testing.

---

## 0. Tenets
1. **Single source of truth**: MongoDB is authoritative for projects, apps, versions, patch facts, hardening results, scan results, EOL/EOSL facts, and autofix logs.
2. **Deterministic APIs**: All writes use idempotent routes or deduplicate by natural keys.
3. **Observability by default**: Every request and job execution emits structured logs and metrics.
4. **AI-in-the-loop, not on the hot path**: AI proposes, dev reviews. Production jobs must have fallback non‑AI logic.
5. **Security first**: Principle of least privilege; secrets only via env; never commit secrets.
6. **Traceability**: Every change (code or data) is attributable via Git commit, job id, and request id.

## 1. Tech Stack
- **Frontend**: React + Vite, React Query, Zustand (or Redux Toolkit), shadcn/ui, Recharts, Zod for schema validation.
- **Backend**: Node.js (Express), Mongoose, BullMQ (Redis) for jobs, node-cron (or BullMQ repeaters), Axios + Cheerio/Playwright for connectors.
- **DB**: MongoDB with time‑series collections for logs/metrics where applicable.
- **Auth**: JWT (access+refresh) with role‑based policies (RBAC).
- **Tests**: Vitest/Jest (unit), Supertest (API), Playwright (e2e), pytest for scripts if needed.
- **CI**: GitHub Actions for lint, type-check (TS), tests, Docker build, image scan.
- **IaC**: Docker Compose (dev), Kubernetes manifests (prod-ready), Trivy scan.

## 2. Git Workflow
- Branches: `main` (protected), `develop`, feature branches `feat/<scope>`, fixes `fix/<scope>`, chores `chore/<scope>`.
- Conventional Commits:
  - `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`
- PR Template must link issue, include risk, rollback, tests.
- Require green CI + at least one code review.

## 3. Coding Standards
- TypeScript for Node and React. Enable `strict` mode.
- Linting: ESLint + Prettier; commit hooks via Husky + lint-staged.
- API contracts in `api/openapi.yaml`; code must match spec (zod + openapi-enforcer in tests).
- Never throw raw errors—wrap with error codes and messages. Always include `requestId` in logs/responses.
- Logging: pino JSON logs; level via `LOG_LEVEL`; include `component`, `jobId`, `projectId`, `applicationId`.
- Feature flags via simple env backed toggles.

## 4. Data Model (Collections)
- **users**(email, roles[], status, createdAt).
- **projects**(name, ownerId, tags[], createdAt).
- **applications**(projectId, vendorKey, name, product, version, env, notes).
- **patchFacts**(applicationId, source, vendorKey, releaseId, releaseDate, patchType, affectedProducts[], cves[], current, referenceUrl, fetchedAt).
- **versionState**(applicationId, reportedVersion, currentPatchVersion, source, method: 'manual'|'bulk'|'offlineUpload'|'agent', observedAt).
- **eolFacts**(vendorKey, product, majorVersion, eolDate, eoslDate, latestMajor, latestMajorEol, sourceUrl, fetchedAt).
- **hardenRuns**(applicationId, benchmark: 'CIS', profile, score, total, passed, failed, warnings, artifacts[], startedAt, finishedAt).
- **scanRuns**(applicationId, method, scope, findingsSummary, severityCounts, artifacts[], startedAt, finishedAt).
- **autofixRuns**(sourceRunId, applicationId, plan, actions[], outcome, logs[], createdAt).
- **jobs**(type, status, cron, lastRunAt, nextRunAt, stats, error).
- **auditLogs**(actor, action, resourceType, resourceId, diff, createdAt).

## 5. Connectors (Vendors)
Create one module per vendor in `connectors/vendors/<vendorKey>.ts` implementing:
```
interface VendorConnector {
  resolveProducts(input: { name: string, version?: string }): Promise<{ vendorKey: string, product: string, majorVersion?: string }>;
  fetchLatestPatch(product: string, version?: string): Promise<PatchFact>;
  fetchReleaseNotes(releaseId: string): Promise<{ html?: string, text?: string, referenceUrl: string }>;
  fetchEOL(product: string): Promise<EolFacts[]>;
}
```
- Use deterministic parsers; fallback to Playwright for dynamic pages.
- Cache by `vendorKey+product+version` for at least 24h.
- Always store `referenceUrl` and `releaseId`.

## 6. CVE & Patch Typing
- Classify patch type by first source label (e.g., vendor tag). If ambiguous, map CVEs to NVD data (local mirror) and label as `CVE`, else `Bugfix` or `Function` (feature).
- Do not call external APIs at runtime without rate limiting and retry/backoff.

## 7. Hardening
- Provide scripts (Ansible, PowerShell, Bash) to score CIS checks. Scripts must **only read/collect** on "check" mode and log remediations to artifacts when `--fix` is provided.
- Upload artifacts (JSON+HTML) to `hardenRuns.artifacts` with SHA256 integrity.

## 8. Security Scanning
- Supported: host baseline (nmap+vuln scripts), dependency scan (trivy/grype), config lint (kube‑bench/ansible‑lint), and (optional) authenticated checks.
- For **offline** assets, use the collector scripts to generate JSON evidence for upload.

## 9. Automated Fix
- Autofix is triggered when: high/critical CVE patch available; hardening score < target; or scan finds high severity issues.
- Autofix plans are dry‑run by default; require approval unless policy allows auto‑apply.

## 10. Testing Strategy
- Unit coverage >= 80% for business logic and parsers.
- Contract tests against OpenAPI.
- Job simulators: seed fake vendor pages to test parsers.
- E2E against Docker Compose env; record fixtures for CI.

## 11. Observability
- Metrics: jobs processed, vendor fetch latency, parser error rate, compliance score by project, patch SLA days.
- Dashboards: Grafana via Prometheus scrape of `/metrics`.

## 12. RBAC
- Roles: admin, maintainer, operator, auditor, viewer.
- Permissions matrix lives in `config/rbac.ts` and is enforced on routes and UI.

## 13. AI Usage (Cursor)
- Always include: repo map, task objective, file paths to change, acceptance tests, constraints, and rollback steps.
- Cursor agents must **never** auto‑push to `main`; open PRs with diffs and tests.

## 14. Definition of Done
- Feature behind flag if risky, unit+e2e tests, docs updated, telemetry added, roll‑back plan in PR.
