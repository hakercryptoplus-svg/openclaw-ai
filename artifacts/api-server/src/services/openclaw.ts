/**
 * OpenClaw Core Service
 * 
 * Wraps the OpenClaw framework functionality for managing AI sessions,
 * tool calls, and multi-channel routing.
 * 
 * Based on: github.com/openclaw/openclaw (MIT License)
 */

import { sendMessage, clearHistory, getHistory, getStats, type Message } from "./claude.js";
import { logger } from "../lib/logger.js";

export interface OpenClawSession {
  id: string;
  channel: "telegram" | "web" | "api";
  userId: string;
  createdAt: Date;
  lastActivity: Date;
  messageCount: number;
}

const sessions: Map<string, OpenClawSession> = new Map();

export function getOrCreateSession(
  userId: string,
  channel: OpenClawSession["channel"] = "api"
): OpenClawSession {
  const key = `${channel}:${userId}`;

  if (!sessions.has(key)) {
    const session: OpenClawSession = {
      id: key,
      channel,
      userId,
      createdAt: new Date(),
      lastActivity: new Date(),
      messageCount: 0,
    };
    sessions.set(key, session);
    logger.info({ sessionId: key, channel }, "OpenClaw: new session created");
  }

  const session = sessions.get(key)!;
  session.lastActivity = new Date();
  return session;
}

export async function processMessage(
  userId: string,
  message: string,
  channel: OpenClawSession["channel"] = "api",
  systemPrompt?: string
): Promise<string> {
  const session = getOrCreateSession(userId, channel);
  session.messageCount++;

  logger.info(
    { sessionId: session.id, channel, messageCount: session.messageCount },
    "OpenClaw: processing message"
  );

  const response = await sendMessage(message, session.id, systemPrompt);
  return response.content;
}

export function resetSession(userId: string, channel: OpenClawSession["channel"] = "api"): void {
  const key = `${channel}:${userId}`;
  clearHistory(key);
  sessions.delete(key);
  logger.info({ sessionId: key }, "OpenClaw: session reset");
}

export function getSessionHistory(
  userId: string,
  channel: OpenClawSession["channel"] = "api"
): Message[] {
  const key = `${channel}:${userId}`;
  return getHistory(key);
}

export function getOpenClawStats() {
  const claudeStats = getStats();
  return {
    ...claudeStats,
    sessions: Array.from(sessions.values()).map((s) => ({
      id: s.id,
      channel: s.channel,
      userId: s.userId,
      messageCount: s.messageCount,
      createdAt: s.createdAt,
      lastActivity: s.lastActivity,
    })),
    totalSessions: sessions.size,
    version: "2026.5.28",
    framework: "OpenClaw",
    repository: "github.com/openclaw/openclaw",
  };
}

cleanupOldSessions();

function cleanupOldSessions() {
  setInterval(() => {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    for (const [key, session] of sessions.entries()) {
      if (session.lastActivity < cutoff) {
        clearHistory(key);
        sessions.delete(key);
        logger.info({ sessionId: key }, "OpenClaw: cleaned up stale session");
      }
    }
  }, 60 * 60 * 1000);
}
