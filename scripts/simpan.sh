#!/usr/bin/env bash
# Commit file yang berubah lalu push. Dipakai workflow: bash scripts/simpan.sh "pesan" file...
set -euo pipefail
pesan=$1
shift
git add -- "$@"
git diff --cached --quiet && exit 0
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git commit -qm "$pesan"
for _ in 1 2 3 4 5; do
  git pull -q --rebase && git push -q && exit 0
  sleep 3
done
exit 1
