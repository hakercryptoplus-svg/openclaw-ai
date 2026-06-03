import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import chatRouter from "./chat.js";
import botRouter from "./bot.js";
import dashboardRouter from "./dashboard.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chatRouter);
router.use(botRouter);
router.use(dashboardRouter);

export default router;
