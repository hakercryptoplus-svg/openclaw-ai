# 🦞 OpenClaw — مساعد AI شخصي مدمج

> نسخة مُعدّة للنشر الفوري على Replit | مدعوم بـ Claude API | بوت تيليجرام + لوحة تحكم ويب

[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![OpenClaw](https://img.shields.io/badge/Framework-OpenClaw-ff6b6b.svg)](https://github.com/openclaw/openclaw)
[![Node.js](https://img.shields.io/badge/Node.js-24-green.svg)](https://nodejs.org)

---

## 📋 نظرة عامة

هذا المستودع يحتوي على نظام **OpenClaw** المتكامل — مساعد ذكاء اصطناعي شخصي مفتوح المصدر، مُعدّ للعمل الفوري على Replit مع:

- 🤖 **بوت تيليجرام** مرتبط بـ Claude API، محدود للـ Chat ID المحدد فقط
- 🌐 **لوحة تحكم ويب** متكاملة لمراقبة وإدارة النظام
- 🧠 **Claude API** عبر endpoint مخصص (llm.atxp.ai)
- 📦 **API Server** بـ Express 5 + TypeScript

---

## 🏗️ بنية المشروع

```
workspace/
├── artifacts/
│   ├── api-server/              # الخادم الرئيسي (Express 5 + TypeScript)
│   │   ├── src/
│   │   │   ├── index.ts         # نقطة الدخول + تشغيل البوت
│   │   │   ├── app.ts           # Express app + static files
│   │   │   ├── services/
│   │   │   │   ├── openclaw.ts  # OpenClaw core service
│   │   │   │   ├── claude.ts    # Claude API integration
│   │   │   │   └── telegram.ts  # Telegram bot service
│   │   │   └── routes/
│   │   │       ├── index.ts     # Router aggregator
│   │   │       ├── health.ts    # Health check
│   │   │       ├── chat.ts      # Chat API endpoints
│   │   │       ├── bot.ts       # Bot control endpoints
│   │   │       └── dashboard.ts # Dashboard serving
│   │   ├── public/
│   │   │   └── dashboard.html   # لوحة التحكم (HTML/JS)
│   │   └── package.json
│   └── mockup-sandbox/          # Component preview (Vite)
├── lib/
│   ├── api-spec/                # OpenAPI 3.1 spec
│   ├── api-zod/                 # Zod schemas (auto-generated)
│   ├── api-client-react/        # React Query client (auto-generated)
│   └── db/                      # Drizzle ORM + PostgreSQL
├── scripts/                     # Utility scripts
├── AGENTS.md                    # Agent deployment instructions
└── README.md                    # هذا الملف
```

---

## ⚙️ متغيرات البيئة المطلوبة

| المتغير | الوصف | القيمة الافتراضية |
|---------|-------|-------------------|
| `TELEGRAM_BOT_TOKEN` | توكن بوت تيليجرام | — (مطلوب) |
| `TELEGRAM_ALLOWED_CHAT_ID` | Chat ID المسموح به حصراً | — (مطلوب) |
| `LLM_API_URL` | رابط Claude API | `https://llm.atxp.ai/v1/chat/completions` |
| `LLM_API_KEY` | مفتاح/توكن API | — (مطلوب) |
| `LLM_MODEL` | اسم الموديل | `claude-opus-4-8` |
| `PORT` | منفذ الخادم | يُحدده Replit تلقائياً |

---

## 🚀 التشغيل الفوري على Replit

### الطريقة 1: Replit Agent (الأسرع)

1. افتح هذا المستودع في Replit
2. اطلب من Agent: **"قم بتشغيل المشروع وتثبيت التبعيات"**
3. Agent سيقرأ `AGENTS.md` وينفذ كل شيء تلقائياً

### الطريقة 2: يدوي

```bash
# 1. تثبيت التبعيات
pnpm install

# 2. بناء المشروع
pnpm --filter @workspace/api-server run build

# 3. تشغيل الخادم
pnpm --filter @workspace/api-server run start
```

### الطريقة 3: سكربت الإعداد التلقائي

```bash
bash scripts/setup.sh
```

---

## 🌐 نقاط API المتاحة

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| `GET` | `/api/healthz` | فحص صحة الخادم |
| `POST` | `/api/chat` | إرسال رسالة لـ Claude |
| `GET` | `/api/chat/:id/history` | سجل محادثة |
| `DELETE` | `/api/chat/:id` | مسح سجل |
| `GET` | `/api/chat/stats` | إحصائيات Claude |
| `GET` | `/api/bot/status` | حالة بوت تيليجرام |
| `POST` | `/api/bot/start` | تشغيل البوت |
| `POST` | `/api/bot/stop` | إيقاف البوت |
| `GET` | `/api/dashboard` | لوحة التحكم الرئيسية |

### مثال على استخدام Chat API:

```bash
curl -X POST "$APP_URL/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"message": "مرحبا", "sessionId": "my-session"}'
```

---

## 🤖 بوت تيليجرام

البوت يعمل فقط مع Chat ID المحدد في `TELEGRAM_ALLOWED_CHAT_ID`.

### الأوامر المتاحة:
- `/start` — رسالة ترحيب + قائمة الأوامر
- `/clear` — مسح سجل المحادثة
- `/history` — عرض عدد الرسائل
- `/status` — حالة النظام

---

## 🔧 التطوير المحلي

```bash
# متطلبات النظام
node >= 22.19
pnpm >= 10

# تثبيت وبناء
pnpm install
pnpm run build  # يبني جميع الـ artifacts

# تشغيل في وضع التطوير
pnpm --filter @workspace/api-server run dev
```

---

## 📜 الترخيص

MIT License — مبني فوق [OpenClaw](https://github.com/openclaw/openclaw) (MIT)
