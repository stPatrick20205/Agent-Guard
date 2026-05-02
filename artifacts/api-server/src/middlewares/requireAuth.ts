import type { Request, Response, NextFunction } from "express";
import { verifyAuthToken } from "../lib/authToken";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (req.session.userId && req.session.workspaceId) {
    next();
    return;
  }

  const header = req.headers["authorization"];
  if (typeof header === "string" && header.startsWith("Bearer ")) {
    const token = header.slice("Bearer ".length).trim();
    const payload = verifyAuthToken(token);
    if (payload) {
      req.session.userId = payload.userId;
      req.session.workspaceId = payload.workspaceId;
      next();
      return;
    }
  }

  res.status(401).json({ error: "Not authenticated" });
}
