# 🤖 AGENTS.md — تعليمات النشر التلقائي لـ Replit Agent

> هذا الملف يُوجّه أي Replit Agent لإعادة بناء وتشغيل المشروع بالكامل تلقائياً بدون أي تدخل يدوي.

---

## الهدف

بناء وتشغيل نظام **OpenClaw** الكامل يتضمن:
1. خادم Express 5 + TypeScript
2. بوت تيليجرام مرتبط بـ Claude API
3. لوحة تحكم ويب

---

## خطوات التنفيذ التلقائي

### الخطوة 1: فحص البيئة

```bash
node --version   # يجب أن يكون >= 22
pnpm --version   # يجب أن يكون >= 10
```

### الخطوة 2: تثبيت التبعيات

```bash
pnpm install
```

### الخطوة 3: إعداد متغيرات البيئة

تأكد من وجود المتغيرات التالية في Replit Secrets:

| المتغير | الوصف |
|---------|-------|
| `TELEGRAM_BOT_TOKEN` | توكن بوت تيليجرام |
| `TELEGRAM_ALLOWED_CHAT_ID` | Chat ID المسموح به |
| `LLM_API_URL` | رابط Claude API |
| `LLM_API_KEY` | مفتاح API |
| `LLM_MODEL` | اسم الموديل |
| `PORT` | منفذ الخادم (Replit يضبطه تلقائياً) |

### الخطوة 4: بناء المشروع

```bash
pnpm --filter @workspace/api-server run build
```

### الخطوة 5: تشغيل الخادم

```bash
pnpm --filter @workspace/api-server run start
```

---

## Workflow Configuration (artifact.toml)

الـ workflow الخاص بـ api-server يوجد في:
`artifacts/api-server/.replit-artifact/artifact.toml`

يجب أن يكون:
```toml
[run]
command = "pnpm run build && pnpm run start"
```

---

## التحقق من النجاح

بعد التشغيل، تحقق من:

1. **Health Check:**
   ```bash
   curl https://$REPLIT_DEV_DOMAIN/api/healthz
   # المتوقع: {"status":"ok"}
   ```

2. **Dashboard:**
   افتح: `https://$REPLIT_DEV_DOMAIN/api/dashboard`

3. **Chat API:**
   ```bash
   curl -X POST https://$REPLIT_DEV_DOMAIN/api/chat \
     -H "Content-Type: application/json" \
     -d '{"message":"مرحبا","sessionId":"test"}'
   ```

4. **Bot Status:**
   ```bash
   curl https://$REPLIT_DEV_DOMAIN/api/bot/status
   # المتوقع: {"isRunning":true,...}
   ```

---

## هيكل الملفات الأساسية

```
artifacts/api-server/
├── src/
│   ├── index.ts          ← نقطة الدخول (يشغّل البوت)
│   ├── app.ts            ← Express app
│   ├── services/
│   │   ├── openclaw.ts   ← OpenClaw core
│   │   ├── claude.ts     ← Claude API
│   │   └── telegram.ts   ← Telegram bot
│   └── routes/
│       ├── index.ts      ← Router
│       ├── health.ts     ← /healthz
│       ├── chat.ts       ← /chat
│       ├── bot.ts        ← /bot
│       └── dashboard.ts  ← /dashboard
└── public/
    └── dashboard.html    ← لوحة التحكم
```

---

## استكشاف الأخطاء

| المشكلة | الحل |
|---------|------|
| `Cannot find module` | شغّل `pnpm install` مجدداً |
| `PORT not set` | Replit يضبطه تلقائياً — لا تحتاج لتغيير |
| `Telegram bot not starting` | تحقق من `TELEGRAM_BOT_TOKEN` و `TELEGRAM_ALLOWED_CHAT_ID` |
| `Claude API error` | تحقق من `LLM_API_KEY` و `LLM_API_URL` |
| `Build fails` | شغّل `pnpm --filter @workspace/api-server typecheck` |

---

## إعادة البناء من الصفر

إذا احتجت لإعادة بناء كل شيء:

```bash
# مسح التبعيات وإعادة تثبيتها
rm -rf node_modules artifacts/api-server/node_modules
pnpm install

# مسح ملفات البناء
rm -rf artifacts/api-server/dist

# إعادة البناء
pnpm --filter @workspace/api-server run build

# تشغيل
pnpm --filter @workspace/api-server run start
```
