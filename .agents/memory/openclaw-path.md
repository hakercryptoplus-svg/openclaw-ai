---
name: OpenClaw dashboard static file path
description: How to correctly resolve static file paths after esbuild bundling in this workspace
---

After esbuild bundles all TypeScript into `dist/index.mjs`, `import.meta.url` always resolves relative to `dist/`. Use `process.cwd()` instead for serving static files from `public/`.

**Why:** esbuild collapses all source files into one output, so `__dirname` computed from `import.meta.url` always points to `dist/` regardless of where the original source file was.

**How to apply:** In any Express route that needs to send a static file from the `public/` directory, use:
```typescript
res.sendFile(path.join(process.cwd(), "public", "filename.html"));
```
NOT:
```typescript
res.sendFile(path.resolve(__dirname, "../../public/filename.html"));
```
