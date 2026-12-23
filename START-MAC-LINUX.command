#!/bin/bash
# Mobile Shop App - local server (macOS / Linux)
cd "$(dirname "$0")" || exit 1

IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}')

echo "=========================================================="
echo "  MOBILE SHOP APP  -  local server"
echo "=========================================================="
echo ""
echo "  On this computer:  http://localhost:8080"
[ -n "$IP" ] && echo "  On your phone:    http://$IP:8080"
echo ""
echo "  Connect the phone to the SAME Wi-Fi, then open the link above."
echo "  Keep this window open. Press Ctrl+C to stop."
echo ""

if command -v open >/dev/null 2>&1; then
  open http://localhost:8080
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open http://localhost:8080
fi

python3 -m http.server 8080
