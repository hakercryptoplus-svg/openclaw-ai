#!/usr/bin/env bash
# OpenClaw Setup Script
# Installs dependencies and starts the server

set -e

echo "🦞 OpenClaw Setup Script"
echo "========================"

# Check Node version
NODE_VERSION=$(node -e "process.exit(parseInt(process.version.slice(1)))" 2>/dev/null; echo $?)
echo "✓ Node.js: $(node --version)"

# Check pnpm
echo "✓ pnpm: $(pnpm --version)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
pnpm install

# Build api-server
echo ""
echo "🔨 Building api-server..."
pnpm --filter @workspace/api-server run build

echo ""
echo "✅ Build complete!"
echo ""
echo "🚀 Starting server..."
pnpm --filter @workspace/api-server run start
