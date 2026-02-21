#!/usr/bin/env bash
# Stitch MCP 用: gcloud と ADC が使える環境で起動する（タイムアウト延長パッチ済みローカル版を使用）
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
export HOME="${HOME:-/home/kmilek}"
export PATH="/mnt/c/Users/1kmilek/AppData/Local/Google/Cloud SDK/google-cloud-sdk/bin:${PATH}"
export GOOGLE_CLOUD_PROJECT="${GOOGLE_CLOUD_PROJECT:-presentation-maker-488115}"
export CLOUDSDK_CONFIG="${HOME}/.config/gcloud"
cd "$PROJECT_ROOT" && exec npx stitch-mcp
