import TelegramBot from "node-telegram-bot-api";
import { sendMessage, clearHistory, getHistory } from "./claude.js";
import { logger } from "../lib/logger.js";

const BOT_TOKEN = process.env["TELEGRAM_BOT_TOKEN"] || "";
const ALLOWED_CHAT_ID = parseInt(process.env["TELEGRAM_ALLOWED_CHAT_ID"] || "0", 10);

export interface BotStats {
  isRunning: boolean;
  messagesReceived: number;
  messagesSent: number;
  errors: number;
  startTime: Date | null;
  allowedChatId: number;
  botUsername?: string;
}

const stats: BotStats = {
  isRunning: false,
  messagesReceived: 0,
  messagesSent: 0,
  errors: 0,
  startTime: null,
  allowedChatId: ALLOWED_CHAT_ID,
};

let bot: TelegramBot | null = null;

export function getBotStats(): BotStats {
  return { ...stats };
}

export function startBot(): void {
  if (!BOT_TOKEN) {
    logger.error("TELEGRAM_BOT_TOKEN is not set — bot will not start");
    return;
  }

  if (!ALLOWED_CHAT_ID) {
    logger.error("TELEGRAM_ALLOWED_CHAT_ID is not set — bot will not start");
    return;
  }

  try {
    bot = new TelegramBot(BOT_TOKEN, { polling: true });
    stats.isRunning = true;
    stats.startTime = new Date();

    bot.getMe().then((me) => {
      stats.botUsername = me.username;
      logger.info({ username: me.username, allowedChatId: ALLOWED_CHAT_ID }, "Telegram bot started successfully");
    });

    bot.on("message", async (msg) => {
      const chatId = msg.chat.id;
      const text = msg.text || "";

      logger.info({ chatId, text: text.slice(0, 100) }, "Message received");
      stats.messagesReceived++;

      if (chatId !== ALLOWED_CHAT_ID) {
        logger.warn({ chatId, allowedChatId: ALLOWED_CHAT_ID }, "Unauthorized chat ID — ignoring message");
        return;
      }

      if (!text) {
        await bot!.sendMessage(chatId, "⚠️ الرجاء إرسال رسالة نصية.");
        return;
      }

      if (text === "/start") {
        await bot!.sendMessage(
          chatId,
          `🦞 *مرحباً بك في OpenClaw AI*\n\nأنا مساعدك الذكي المدعوم بـ Claude.\n\n*الأوامر المتاحة:*\n• /clear — مسح سجل المحادثة\n• /history — عرض عدد الرسائل\n• /status — حالة النظام\n\nابدأ بكتابة أي رسالة!`,
          { parse_mode: "Markdown" }
        );
        return;
      }

      if (text === "/clear") {
        clearHistory(String(chatId));
        await bot!.sendMessage(chatId, "✅ تم مسح سجل المحادثة.");
        return;
      }

      if (text === "/history") {
        const history = getHistory(String(chatId));
        await bot!.sendMessage(
          chatId,
          `📝 *سجل المحادثة*\n\nعدد الرسائل: ${history.length}`,
          { parse_mode: "Markdown" }
        );
        return;
      }

      if (text === "/status") {
        await bot!.sendMessage(
          chatId,
          `🟢 *حالة النظام*\n\n• البوت: نشط\n• الرسائل المستقبلة: ${stats.messagesReceived}\n• الرسائل المرسلة: ${stats.messagesSent}\n• الأخطاء: ${stats.errors}`,
          { parse_mode: "Markdown" }
        );
        return;
      }

      try {
        await bot!.sendChatAction(chatId, "typing");

        const response = await sendMessage(text, String(chatId));

        const replyText = response.content || "⚠️ لم أتلق رداً من الذكاء الاصطناعي.";

        const MAX_LENGTH = 4000;
        if (replyText.length > MAX_LENGTH) {
          for (let i = 0; i < replyText.length; i += MAX_LENGTH) {
            await bot!.sendMessage(chatId, replyText.slice(i, i + MAX_LENGTH));
          }
        } else {
          await bot!.sendMessage(chatId, replyText);
        }

        stats.messagesSent++;
        logger.info({ chatId, responseLength: replyText.length }, "Response sent to Telegram");
      } catch (err) {
        stats.errors++;
        logger.error({ err, chatId }, "Error processing message");
        await bot!.sendMessage(chatId, "❌ حدث خطأ أثناء معالجة رسالتك. الرجاء المحاولة مرة أخرى.").catch(() => {});
      }
    });

    bot.on("polling_error", (err) => {
      stats.errors++;
      logger.error({ err }, "Telegram polling error");
    });

    bot.on("error", (err) => {
      stats.errors++;
      logger.error({ err }, "Telegram bot error");
    });
  } catch (err) {
    logger.error({ err }, "Failed to start Telegram bot");
    stats.isRunning = false;
  }
}

export function stopBot(): void {
  if (bot) {
    bot.stopPolling();
    stats.isRunning = false;
    logger.info("Telegram bot stopped");
  }
}
