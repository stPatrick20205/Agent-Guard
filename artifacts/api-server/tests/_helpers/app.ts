import express, { type Express, type Router } from "express";

/**
 * Build a tiny express app for tests. We mount only the route(s) we want to
 * exercise on `/api`, inject a fake session and pino-style logger, and parse
 * JSON bodies. This avoids spinning up the real app (which would attach
 * connect-pg-simple and require a live DB).
 */
export function buildTestApp(opts: {
  router: Router;
  session?: { userId?: number; workspaceId?: number } | null;
}): Express {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    if (opts.session === null) {
      (req as unknown as { session: Record<string, unknown> }).session = {};
    } else {
      (req as unknown as { session: Record<string, unknown> }).session = {
        userId: opts.session?.userId ?? 1,
        workspaceId: opts.session?.workspaceId ?? 1,
      };
    }
    (req as unknown as { log: { warn: () => void; info: () => void; error: () => void } }).log = {
      warn: () => {},
      info: () => {},
      error: () => {},
    };
    next();
  });
  app.use("/api", opts.router);
  return app;
}
