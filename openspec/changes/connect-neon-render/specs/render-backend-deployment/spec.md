# Spec Delta

## ADDED Requirements

### Requirement: Render runs the backend with the production runtime contract

The deployment SHALL preserve the existing Render Native Node service, build the Fastify server from the workspace root using the repository-pinned pnpm version and Node 24, bind to the platform-provided port on `0.0.0.0`, and expose the existing health endpoint to the platform health checker.

#### Scenario: Render configuration points to the existing service runtime
- **WHEN** the Render Blueprint is read for deployment
- **THEN** it SHALL use Native Node with the workspace-pinned toolchain and `/api/health`, contain no credential values, and omit a region override for the existing service

### Requirement: Production secrets and database privileges stay separated

The web service SHALL receive database and authentication secrets only through Render's runtime environment, using least-privilege app and auth roles. The web process SHALL NOT receive a DBA, superuser, or migration credential, and deployment startup SHALL NOT apply SQL migrations.

#### Scenario: Runtime configuration does not grant migration privileges
- **WHEN** the production web service is configured
- **THEN** it SHALL use separate app/auth credentials from the dashboard and SHALL NOT run role creation, seeds, or migrations as part of its start command

### Requirement: Backend readiness reports database availability without details

The deployment SHALL use the existing health API and verify both service and database readiness without exposing connection details.

#### Scenario: Health check confirms database readiness
- **WHEN** the deployed health endpoint is checked while PostgreSQL is reachable
- **THEN** it SHALL return an HTTP success and report `status: "ok"`, without returning database connection details
