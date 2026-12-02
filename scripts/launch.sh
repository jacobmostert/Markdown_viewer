#!/usr/bin/env bash
#
# Start the Markdown Reader server (if it is not already running) and open it in
# the default Windows browser.
#
# This is the entry point behind the Windows desktop shortcut. It exists because
# the app ships as ES modules, which browsers refuse to load from file:// — so
# double-clicking index.html no longer works and the page must be served over
# HTTP.
#
# Serving is bound to 127.0.0.1 and WSL forwards localhost to Windows, so nothing
# is exposed off the machine. The whole project directory is served, which is
# fine for loopback but means sources and node_modules are reachable locally.
#
# Safe to run repeatedly: if the server is already answering, it just opens the
# browser.

set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT=4173
LOCAL_URL="http://127.0.0.1:${PORT}/index.html"
HOSTED_URL="https://jacobmostert.github.io/Markdown_viewer/"
LOG="/tmp/markdown-reader-server.log"

# Opening a Windows browser from WSL. Interop must be enabled.
win_open() {
  local target="$1"
  if [ -x /mnt/c/Windows/System32/cmd.exe ]; then
    /mnt/c/Windows/System32/cmd.exe /c start "" "$target" >/dev/null 2>&1 && return 0
  fi
  return 1
}

is_up() {
  curl -fsS --max-time 2 "$LOCAL_URL" >/dev/null 2>&1
}

if is_up; then
  echo "Server already running on port ${PORT}."
  win_open "http://localhost:${PORT}/" || echo "Open http://localhost:${PORT}/ in your browser."
  exit 0
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "python3 not found in WSL; cannot serve the app." >&2
  win_open "$HOSTED_URL" || true
  exit 1
fi

cd "$ROOT" || exit 1
nohup python3 -m http.server "$PORT" --bind 127.0.0.1 >"$LOG" 2>&1 &
SERVER_PID=$!

for _ in $(seq 1 40); do
  if is_up; then
    echo "Serving ${ROOT} on port ${PORT} (pid ${SERVER_PID})."
    win_open "http://localhost:${PORT}/" || echo "Open http://localhost:${PORT}/ in your browser."
    exit 0
  fi
  # If the process died, stop waiting.
  kill -0 "$SERVER_PID" 2>/dev/null || break
  sleep 0.25
done

echo "The server did not start; see ${LOG}" >&2
echo "Falling back to the hosted copy." >&2
win_open "$HOSTED_URL" || true
exit 1
