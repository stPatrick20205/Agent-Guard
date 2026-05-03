import { Router, type IRouter, type Request, type Response } from "express";
import * as oidc from "openid-client";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, workspacesTable, rulesTable, apiKeysTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { generateApiKey } from "../lib/apiKeys";
import { logger } from "../lib/logger";
import { seedSampleWorkspaceData } from "../lib/seedSampleData";
import "../lib/sessionTypes";

const router: IRouter = Router();

const ISSUER_URL = process.env["ISSUER_URL"] ?? "https://replit.com/oidc";
const REPL_ID = process.env["REPL_ID"];
const ADMIN_EMAILS = (process.env["INITIAL_ADMIN_EMAIL"] ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const ENABLED = Boolean(REPL_ID);

let oidcConfig: oidc.Configuration | null = null;
async function getOidcConfig(): Promise<oidc.Configuration> {
  if (!oidcConfig) {
    if (!REPL_ID) throw new Error("REPL_ID env var not set — Sign in with Replit disabled");
    oidcConfig = await oidc.discovery(new URL(ISSUER_URL), REPL_ID);
  }
  return oidcConfig;
}

function getOrigin(req: Request): string {
  const proto = (req.headers["x-forwarded-proto"] as string) || "https";
  const host = (req.headers["x-forwarded-host"] as string) || (req.headers["host"] as string) || "localhost";
  return `${proto}://${host}`;
}

function setOidcCookie(res: Response, name: string, value: string) {
  res.cookie(name, value, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60 * 1000,
  });
}

function safeReturnTo(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

router.get("/auth/replit/status", (_req, res) => {
  res.json({ enabled: ENABLED });
});

router.get("/auth/replit/login", async (req, res) => {
  if (!ENABLED) {
    res.status(503).send("Sign in with Replit is not configured on this server.");
    return;
  }
  try {
    const config = await getOidcConfig();
    const callbackUrl = `${getOrigin(req)}/api/auth/replit/callback`;

    const state = oidc.randomState();
    const nonce = oidc.randomNonce();
    const codeVerifier = oidc.randomPKCECodeVerifier();
    const codeChallenge = await oidc.calculatePKCECodeChallenge(codeVerifier);

    setOidcCookie(res, "ag_oidc_state", state);
    setOidcCookie(res, "ag_oidc_nonce", nonce);
    setOidcCookie(res, "ag_oidc_verifier", codeVerifier);
    setOidcCookie(res, "ag_oidc_return_to", safeReturnTo(req.query["returnTo"]));

    const authUrl = oidc.buildAuthorizationUrl(config, {
      redirect_uri: callbackUrl,
      response_type: "code",
      scope: "openid email profile",
      state,
      nonce,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      prompt: "login",
    });

    res.redirect(authUrl.href);
  } catch (err) {
    logger.error({ err }, "replit-auth login failed");
    res.status(500).send("Failed to start Replit sign-in.");
  }
});

router.get("/auth/replit/callback", async (req, res) => {
  if (!ENABLED) {
    res.status(503).send("Sign in with Replit is not configured.");
    return;
  }
  try {
    const config = await getOidcConfig();
    const callbackUrl = `${getOrigin(req)}/api/auth/replit/callback`;

    const expectedState = req.cookies?.["ag_oidc_state"];
    const expectedNonce = req.cookies?.["ag_oidc_nonce"];
    const codeVerifier = req.cookies?.["ag_oidc_verifier"];
    const returnTo = safeReturnTo(req.cookies?.["ag_oidc_return_to"]);

    if (!expectedState || !expectedNonce || !codeVerifier) {
      res.status(400).send("Auth session expired — please try again.");
      return;
    }

    res.clearCookie("ag_oidc_state");
    res.clearCookie("ag_oidc_nonce");
    res.clearCookie("ag_oidc_verifier");
    res.clearCookie("ag_oidc_return_to");

    const currentUrl = new URL(`${callbackUrl}${req.url.replace(/^[^?]*/, "")}`);

    const tokens = await oidc.authorizationCodeGrant(config, currentUrl, {
      pkceCodeVerifier: codeVerifier,
      expectedState,
      expectedNonce,
    });

    const claims = tokens.claims();
    if (!claims) {
      res.status(400).send("Sign-in failed — no identity returned.");
      return;
    }

    const rawEmail = ((claims["email"] as string | undefined) ?? "").toLowerCase().trim();
    const emailVerified = claims["email_verified"] === true;

    if (!rawEmail) {
      res.status(400).send("Sign-in failed — your Replit account has no email on file.");
      return;
    }

    // SECURITY: refuse to link OIDC identity to a local account if the IdP did
    // not assert the email is verified. Prevents account takeover via spoofed
    // email claims. We allow new-user creation only when verified.
    if (!emailVerified) {
      res.status(403).send(
        "Sign-in failed — your Replit email is not verified. Please verify your email and try again.",
      );
      return;
    }

    const email = rawEmail;

    // Upsert user by email — coexists with email/password auth.
    let [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));

    if (!user) {
      // Wrap user/workspace/rules/key creation in a single transaction so a
      // mid-flow failure doesn't leave orphan records.
      const randomPwd = crypto.randomBytes(32).toString("hex");
      const passwordHash = await bcrypt.hash(randomPwd, 10);
      const isAdmin = ADMIN_EMAILS.includes(email);
      const { fullKey, keyHash, keyPreview } = generateApiKey();
      const workspaceName = email.split("@")[0] ?? "My Workspace";

      const created = await db.transaction(async (tx) => {
        // OIDC already asserted email is verified above, so trust it locally too.
        const [u] = await tx.insert(usersTable).values({ email, passwordHash, isAdmin, emailVerifiedAt: new Date() }).returning();
        const [w] = await tx.insert(workspacesTable).values({
          userId: u.id,
          name: workspaceName,
          appName: null,
          emailAlertsEnabled: true,
          failOpenOnError: false,
        }).returning();
        await tx.insert(rulesTable).values({
          workspaceId: w.id,
          blockUnknownDomains: true,
          blockBulkActions: true,
          blockCrossUserAccess: true,
          requireReviewHighRisk: true,
          detectPromptInjection: true,
          rateLimitActions: true,
          blockSensitiveExfiltration: true,
        });
        await tx.insert(apiKeysTable).values({
          workspaceId: w.id,
          keyHash,
          keyPreview,
          active: true,
        });
        return { u, w };
      });

      req.session.userId = created.u.id;
      req.session.workspaceId = created.w.id;

      // Seed the brand-new workspace with realistic sample traffic so the
      // dashboard isn't empty on first sign-in.
      await seedSampleWorkspaceData(created.w.id);

      // Pass plaintext key to the dashboard via short-lived cookie
      res.cookie("ag_new_apikey", fullKey, {
        httpOnly: false,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 1000,
      });
      const dest = created.u.isAdmin ? "/admin" : "/dashboard?welcome=1";
      res.redirect(dest);
      return;
    }

    // Existing user — find their workspace and create session
    const [workspace] = await db.select().from(workspacesTable).where(eq(workspacesTable.userId, user.id));
    if (!workspace) {
      res.status(500).send("Account exists but workspace missing — contact support.");
      return;
    }
    // Existing local user signing in via verified OIDC — trust the IdP and
    // mark the email verified if it wasn't already.
    if (!user.emailVerifiedAt) {
      await db.update(usersTable).set({ emailVerifiedAt: new Date() }).where(eq(usersTable.id, user.id));
    }
    req.session.userId = user.id;
    req.session.workspaceId = workspace.id;

    const dest = user.isAdmin ? "/admin" : returnTo;
    res.redirect(dest);
  } catch (err) {
    logger.error({ err }, "replit-auth callback failed");
    res.status(500).send("Sign-in failed. Please try again.");
  }
});

export default router;
