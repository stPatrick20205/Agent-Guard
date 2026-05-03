import { EventEmitter } from "node:events";

/**
 * Process-wide pub/sub for live action logs.
 *
 * Usage:
 *   publishLog(workspaceId, serialisedLog)
 *   const unsub = subscribeLogs(workspaceId, (log) => { ... });
 *
 * Single-instance only — fine for the current single-process API server.
 * If we ever scale horizontally we'd back this with Redis pub/sub.
 */

type LogEvent = Record<string, unknown> & { id: number };

const emitter = new EventEmitter();
emitter.setMaxListeners(0); // unlimited subscribers

function channel(workspaceId: number) {
  return `log:${workspaceId}`;
}

export function publishLog(workspaceId: number, log: LogEvent): void {
  emitter.emit(channel(workspaceId), log);
}

export function subscribeLogs(
  workspaceId: number,
  listener: (log: LogEvent) => void,
): () => void {
  const ch = channel(workspaceId);
  emitter.on(ch, listener);
  return () => emitter.off(ch, listener);
}
