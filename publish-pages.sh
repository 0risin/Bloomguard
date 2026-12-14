#!/bin/sh
set -eu
cd "$(dirname "$0")"
git fetch origin main
parent=$(git ls-remote origin refs/heads/gh-pages | cut -f1)
if [ -n "$parent" ]; then
  git fetch origin gh-pages
  set -- -p "$parent"
else
  set --
fi
game=$(git rev-parse origin/main:Bloomguard.html)
tree=$(printf '100644 blob %s\tindex.html\n100644 blob %s\t.nojekyll\n' "$game" "$(git hash-object -w --stdin </dev/null)" | git mktree)
if [ -n "$parent" ] && [ "$(git rev-parse "$parent^{tree}")" = "$tree" ]; then
  echo 'The current build is already published.'
  exit 0
fi
export GIT_AUTHOR_NAME=0risin GIT_COMMITTER_NAME=0risin GIT_AUTHOR_EMAIL=7229990+0risin@users.noreply.github.com GIT_COMMITTER_EMAIL=7229990+0risin@users.noreply.github.com
commit=$(git commit-tree "$tree" "$@" -m 'Serve the standalone game on GitHub Pages')
git push origin "$commit:refs/heads/gh-pages"
