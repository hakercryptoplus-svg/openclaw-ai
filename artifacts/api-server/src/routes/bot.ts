import { Router, type IRouter } from "express";
import { getBotStats, startBot, stopBot } from "../services/telegram.js";

const router: IRouter = Router();

router.get("/bot/status", (_req, res) => {
  res.json(getBotStats());
});

router.post("/bot/start", (_req, res) => {
  startBot();
  res.json({ success: true, message: "Bot start requested" });
});

router.post("/bot/stop", (_req, res) => {
  stopBot();
  res.json({ success: true, message: "Bot stopped" });
});

export default router;
