import { Router, type IRouter } from "express";
import { sendMessage, clearHistory, getHistory, getStats } from "../services/claude.js";

const router: IRouter = Router();

router.post("/chat", async (req, res) => {
  const { message, sessionId = "web", systemPrompt } = req.body as {
    message?: string;
    sessionId?: string;
    systemPrompt?: string;
  };

  if (!message) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  try {
    const response = await sendMessage(message, sessionId, systemPrompt);
    res.json({ success: true, ...response });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: "Failed to get response", details: msg });
  }
});

router.delete("/chat/:sessionId", (req, res) => {
  clearHistory(req.params["sessionId"]!);
  res.json({ success: true, message: "History cleared" });
});

router.get("/chat/:sessionId/history", (req, res) => {
  const history = getHistory(req.params["sessionId"]!);
  res.json({ history });
});

router.get("/chat/stats", (_req, res) => {
  res.json(getStats());
});

export default router;
