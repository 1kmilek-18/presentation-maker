#!/usr/bin/env bash
# Stitch MCP をこのプロジェクトで使えるようにするセットアップスクリプト。
# 新規プロジェクトや別プロジェクトで実行し、その後 docs/MCP_SETUP.md の「2. Cursor の MCP 設定」に従って mcp.json を編集する。
#
# 使い方:
#   GOOGLE_CLOUD_PROJECT=your-gcp-project-id ./scripts/setup-mcp-stitch.sh
#   # または
#   ./scripts/setup-mcp-stitch.sh your-gcp-project-id
#
# オプションの環境変数:
#   MCP_HOME         ... WSL のホーム（gcloud が ADC を読む場所）。未設定時は $HOME
#   MCP_GCLOUD_BIN   ... gcloud の bin ディレクトリのフルパス。未設定時は Windows SDK の典型パス

set -e

# プロジェクトルート = このスクリプトの親ディレクトリ
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# GCP プロジェクト ID
GOOGLE_CLOUD_PROJECT="${GOOGLE_CLOUD_PROJECT:-$1}"
if [[ -z "$GOOGLE_CLOUD_PROJECT" ]]; then
  echo "Usage: GOOGLE_CLOUD_PROJECT=your-project-id $0"
  echo "   or: $0 your-project-id"
  exit 1
fi

# オプション: gcloud のパス（WSL から Windows の gcloud を叩く場合の典型例）
MCP_HOME="${MCP_HOME:-$HOME}"
# Windows の Google Cloud SDK（WSL から見たパス）— 環境に合わせて変更可
DEFAULT_GCLOUD_BIN="/mnt/c/Users/1kmilek/AppData/Local/Google/Cloud SDK/google-cloud-sdk/bin"
MCP_GCLOUD_BIN="${MCP_GCLOUD_BIN:-$DEFAULT_GCLOUD_BIN}"

echo "[MCP Stitch] Project root: $PROJECT_ROOT"
echo "[MCP Stitch] GOOGLE_CLOUD_PROJECT: $GOOGLE_CLOUD_PROJECT"
echo "[MCP Stitch] MCP_HOME: $MCP_HOME"
echo "[MCP Stitch] gcloud bin: $MCP_GCLOUD_BIN"

# 1. stitch-mcp をローカルにインストール
echo "[MCP Stitch] Installing stitch-mcp..."
cd "$PROJECT_ROOT"
npm install stitch-mcp --save-dev

# 2. タイムアウトを 60 秒にパッチ
PATCH_FILE="$PROJECT_ROOT/node_modules/stitch-mcp/index.js"
if [[ -f "$PATCH_FILE" ]]; then
  if grep -q 'timeout: 10000' "$PATCH_FILE"; then
    sed -i 's/timeout: 10000, \/\/ 10s timeout for CLI commands/timeout: 60000, \/\/ 60s timeout for CLI commands (gcloud token refresh can be slow)/' "$PATCH_FILE"
    echo "[MCP Stitch] Patched gcloud timeout to 60s."
  else
    echo "[MCP Stitch] Timeout already patched or format changed; skipping."
  fi
else
  echo "[MCP Stitch] WARNING: $PATCH_FILE not found; skip timeout patch."
fi

# 3. ラッパースクリプトを生成
RUN_SCRIPT="$SCRIPT_DIR/run-stitch-mcp.sh"
cat > "$RUN_SCRIPT" << 'WRAPPER_EOF'
#!/usr/bin/env bash
# Stitch MCP: gcloud と ADC が使える環境で起動（タイムアウト延長パッチ済みローカル版）
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
export HOME="__MCP_HOME__"
export PATH="__MCP_GCLOUD_BIN__:${PATH}"
export GOOGLE_CLOUD_PROJECT="__GOOGLE_CLOUD_PROJECT__"
export CLOUDSDK_CONFIG="${HOME}/.config/gcloud"
cd "$PROJECT_ROOT" && exec npx stitch-mcp
WRAPPER_EOF

# プレースホルダを実際の値に置換（sed の区切りは | を使用）
sed -i "s|__MCP_HOME__|$MCP_HOME|g" "$RUN_SCRIPT"
sed -i "s|__MCP_GCLOUD_BIN__|$MCP_GCLOUD_BIN|g" "$RUN_SCRIPT"
sed -i "s|__GOOGLE_CLOUD_PROJECT__|$GOOGLE_CLOUD_PROJECT|g" "$RUN_SCRIPT"
chmod +x "$RUN_SCRIPT"
echo "[MCP Stitch] Wrapper script written: $RUN_SCRIPT"

# 4. 次のステップを表示
echo ""
echo "--- Next steps ---"
echo "1. (If not done) In WSL, run:"
echo "   gcloud config set project $GOOGLE_CLOUD_PROJECT"
echo "   gcloud auth application-default login"
echo "   gcloud auth application-default set-quota-project $GOOGLE_CLOUD_PROJECT"
echo ""
echo "2. Add Stitch to your MCP config (see docs/MCP_SETUP.md):"
echo "   Windows: C:\\Users\\<YOU>\.cursor\\mcp.json"
echo "   WSL:     ~/.cursor/mcp.json"
echo ""
echo '   "stitch": {'
echo '     "command": "/bin/bash",'
echo "     \"args\": [\"$RUN_SCRIPT\"]"
echo '   }'
echo ""
echo "3. Restart Cursor and check Settings > MCP for Stitch."
echo "   Full guide: docs/MCP_SETUP.md"
echo "---"
