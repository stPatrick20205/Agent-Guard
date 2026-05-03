import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import replitAuthRouter from "./replitAuth";
import apiKeysRouter from "./apiKeys";
import firewallRouter from "./firewall";
import logsRouter from "./logs";
import rulesRouter from "./rules";
import statsRouter from "./stats";
import certificatesRouter from "./certificates";
import appsRouter from "./apps";
import settingsRouter from "./settings";
import aiRouter from "./ai";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(replitAuthRouter);
router.use(apiKeysRouter);
router.use(firewallRouter);
router.use(logsRouter);
router.use(rulesRouter);
router.use(statsRouter);
router.use(certificatesRouter);
router.use(appsRouter);
router.use(settingsRouter);
router.use(aiRouter);
router.use(adminRouter);

export default router;
