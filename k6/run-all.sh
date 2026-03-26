#!/bin/bash
# k6/run-all.sh
# -----------------------------------------------
# Run all TaskFlow k6 browser tests in sequence
# -----------------------------------------------
# Usage:
#   chmod +x k6/run-all.sh
#   ./k6/run-all.sh
#
# With custom base URL:
#   BASE_URL=https://your-app.com ./k6/run-all.sh
#
# Prerequisites:
#   - k6 installed (https://grafana.com/docs/k6/latest/set-up/install-k6/)
#   - TaskFlow app running (npm run dev)
# -----------------------------------------------

BASE_URL=${BASE_URL:-"http://localhost:3000"}
RESULTS_DIR="k6/reports/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$RESULTS_DIR"

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║        TaskFlow k6 Browser Tests         ║"
echo "╚══════════════════════════════════════════╝"
echo "  Base URL : $BASE_URL"
echo "  Reports  : $RESULTS_DIR"
echo ""

run_test() {
  local name=$1
  local script=$2
  echo "▶ Running: $name"
  echo "─────────────────────────────────────────"
  k6 run \
    --env BASE_URL="$BASE_URL" \
    --summary-export="$RESULTS_DIR/${name}.json" \
    "$script"
  echo ""
}

# Run tests in order of complexity
run_test "01-landing-page"    "k6/scripts/01-landing-page.js"
run_test "02-login-flow"      "k6/scripts/02-login-flow.js"
run_test "03-kanban-board"    "k6/scripts/03-kanban-board.js"
run_test "05-mobile"          "k6/scripts/05-mobile-emulation.js"
run_test "06-registration"    "k6/scripts/06-registration-flow.js"
# Hybrid last — it generates the most load
run_test "04-hybrid-load"     "k6/scripts/04-hybrid-load-test.js"

echo ""
echo "✅ All tests complete. Results in: $RESULTS_DIR"
