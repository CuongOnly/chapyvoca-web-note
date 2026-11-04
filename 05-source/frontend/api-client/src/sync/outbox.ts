/**
 * @file 05-source/frontend/api-client/src/sync/outbox.ts
 * @purpose Local unsynced events → POST batches ≤500; idempotent by (deviceId, seq)
 * @exports createOutbox(eventRepo, http)
 * @reuses storage.EventRepo
 * @standards SEC-12, TS-03, ALG-11
 * @change openspec/changes/sync-v1  (implement there; keep this header up to date)
 * STATUS: skeleton — no implementation yet.
 */
export {};
