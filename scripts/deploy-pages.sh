#!/usr/bin/env bash
# Build frontend and output to docs/ for GitHub Pages "Deploy from a branch".
# Run from repo root:
#   REPO_NAME=SuccessStories-Agent VITE_API_URL=https://your-api.onrender.com ./scripts/deploy-pages.sh

set -e
REPO_NAME=${REPO_NAME:-}
VITE_API_URL=${VITE_API_URL:-}

if [ -z "$REPO_NAME" ]; then
  echo "Set REPO_NAME (e.g. SuccessStories-Agent). Example: REPO_NAME=SuccessStories-Agent VITE_API_URL=https://api.onrender.com $0"
  exit 1
fi

echo "Building frontend for GitHub Pages (base=/$REPO_NAME/)..."
cd "$(dirname "$0")/../frontend"
VITE_BASE_PATH="/$REPO_NAME/" VITE_API_URL="$VITE_API_URL" npm run build

echo "Copying build to docs/..."
rm -rf ../docs
mkdir -p ../docs
cp -r dist/* ../docs/

echo "Done. Commit and push docs/ to main, then set GitHub repo Settings → Pages → Deploy from branch main, folder /docs"
