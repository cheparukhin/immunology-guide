#!/usr/bin/env bash
# Compresses the JavaScript of an assembled copy of the site in place: comments and long names go, every
# file keeps its path and its exports. The publishing workflow runs it on _site; never run it on the repository.
#   tools/minify-site.sh <copy of the site>
set -euo pipefail
site=${1:?usage: tools/minify-site.sh <copy of the site>}
[ -e "$site/.git" ] || [ -e "$site/tools" ] && { echo "refusing: $site is the repository, not a copy of the site" >&2; exit 2; }
here=$(cd "$(dirname "$0")" && pwd)
bin="$here/node_modules/.bin/esbuild"
cd "$site"
files=$(find assets/js -name '*.js' ! -name '*.min.js')
if [ -x "$bin" ]; then run=("$bin"); else run=(npx --yes esbuild@0.28.2); fi
# shellcheck disable=SC2086
"${run[@]}" $files --minify --format=esm --target=es2022 --charset=utf8 --outdir=assets/js --outbase=assets/js --allow-overwrite --log-level=error
# Nearly every function of these files runs when a figure mounts. This line has Chrome compile them all while the file
# loads, off the main thread, and not one by one in the middle of the mount (other browsers read a comment).
for f in $files assets/vendor/gsap/*.js; do
  { echo '//# allFunctionsCalledOnLoad'; cat "$f"; } > "$f.tmp"
  mv "$f.tmp" "$f"
done
echo "minified $(echo "$files" | wc -l | tr -d ' ') files"
