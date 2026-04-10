#!/usr/bin/env bash
# One-time: run `gh auth login` (or export GH_TOKEN), then run this from repo root.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
export PATH="${HOME}/.local/bin:${PATH}"

if ! command -v gh >/dev/null 2>&1; then
  echo "Install GitHub CLI: https://cli.github.com/ (or use ~/.local/bin/gh)"
  exit 1
fi

if ! gh auth status -h github.com >/dev/null 2>&1; then
  echo "Not logged in. Run: gh auth login -h github.com"
  exit 1
fi

OWNER_REPO="GokulanandM/SensaiHackathon"
if git remote get-url origin >/dev/null 2>&1; then
  echo "Remote origin already set; pushing main and development…"
  git push -u origin main
  git push -u origin development
else
  echo "Creating ${OWNER_REPO} and pushing…"
  gh repo create "${OWNER_REPO}" \
    --public \
    --description "Sensai hackathon — Next.js frontend (sensai-frontend) and FastAPI backend (sensai-backend)" \
    --source=. \
    --remote=origin \
    --push
  git push -u origin development
fi

echo "Done. Default branch on GitHub may still be main; development is pushed for ongoing work."
