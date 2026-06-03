import axios from "axios";
import { logger } from "../lib/logger.js";

const LLM_API_URL = process.env["LLM_API_URL"] || "https://llm.atxp.ai/v1/chat/completions";
const LLM_API_KEY = process.env["LLM_API_KEY"] || "";
const LLM_MODEL = process.env["LLM_MODEL"] || "claude-opus-4-8";

export interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ClaudeResponse {
  content: string;
  model: string;
  usage?: {
    input_tokens: number;
    output_tokens: number;
  };
}

const conversationHistory: Map<string, Message[]> = new Map();

export async function sendMessage(
  userMessage: string,
  sessionId: string = "default",
  systemPrompt?: string
): Promise<ClaudeResponse> {
  if (!conversationHistory.has(sessionId)) {
    conversationHistory.set(sessionId, []);
  }

  const history = conversationHistory.get(sessionId)!;
  history.push({ role: "user", content: userMessage });

  const messages: Message[] = systemPrompt
    ? [{ role: "system", content: systemPrompt }, ...history]
    : [...history];

  logger.info({ sessionId, model: LLM_MODEL, messages: messages.length }, "Sending request to Claude API");

  const response = await axios.post(
    LLM_API_URL,
    {
      model: LLM_MODEL,
      messages,
    },
    {
      headers: {
        Authorization: `Bearer ${LLM_API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 60000,
    }
  );

  const assistantMessage = response.data.choices?.[0]?.message?.content || "";
  history.push({ role: "assistant", content: assistantMessage });

  if (history.length > 40) {
    conversationHistory.set(sessionId, history.slice(-40));
  }

  logger.info({ sessionId, responseLength: assistantMessage.length }, "Received response from Claude API");

  return {
    content: assistantMessage,
    model: response.data.model || LLM_MODEL,
    usage: response.data.usage,
  };
}

export function clearHistory(sessionId: string): void {
  conversationHistory.delete(sessionId);
  logger.info({ sessionId }, "Conversation history cleared");
}

export function getHistory(sessionId: string): Message[] {
  return conversationHistory.get(sessionId) || [];
}

export function getStats() {
  return {
    activeSessions: conversationHistory.size,
    sessions: Array.from(conversationHistory.entries()).map(([id, msgs]) => ({
      sessionId: id,
      messageCount: msgs.length,
    })),
    model: LLM_MODEL,
    apiUrl: LLM_API_URL,
  };
}
