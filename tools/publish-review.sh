#!/bin/bash
# Publish a review copy of the site to a second GitHub Pages address, apart from the public one.
# Usage: tools/publish-review.sh [<git ref>]        (default: HEAD)
#   REVIEW_REPO=owner/name sets the target repo (default: cheparukhin/immunology-guide-review,
#   served at https://cheparukhin.github.io/immunology-guide-review/). The repo must exist, with
#   GitHub Pages set to deploy from the root of its main branch.
# The copy holds the committed files of <ref>, never the working tree, less the rsync excludes of
# .github/workflows/pages.yml. It differs from the public site in four ways: canonical and share
# links use the review address, every page carries <meta name="robots" content="noindex">,
# sitemap.xml is left out, and version.txt names the branch, commit and commit date.
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"; cd "$SRC"
REF="${1:-HEAD}"
REPO="${REVIEW_REPO:-cheparukhin/immunology-guide-review}"
URL="https://${REPO%%/*}.github.io/${REPO##*/}/"
SHA="$(git rev-parse --short "$REF^{commit}")"
NAME="$(git rev-parse --abbrev-ref "$REF" 2>/dev/null || true)"   # the branch name, when <ref> is one
if [ -z "$NAME" ] || [ "$NAME" = HEAD ]; then NAME="$REF"; fi
WHEN="$(git show -s --format=%cs "$REF^{commit}")"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT

mkdir "$WORK/tree"; git archive "$REF" | tar -x -C "$WORK/tree"
EXCLUDES=()
while IFS= read -r pat; do EXCLUDES+=(--exclude "$pat"); done \
  < <(grep -o -- "--exclude '[^']*'" "$WORK/tree/.github/workflows/pages.yml" | sed "s/^--exclude '//; s/'\$//")
[ "${#EXCLUDES[@]}" -gt 0 ] || { echo "could not read the exclude list from .github/workflows/pages.yml" >&2; exit 1; }

git clone --quiet "git@github.com:$REPO.git" "$WORK/site" 2>/dev/null \
  || { echo "could not clone $REPO: create it first (tools/README.md, Preview and deploy)" >&2; exit 1; }
# Dotfiles (.git, .nojekyll) are excluded, so --delete leaves them in place.
rsync -a --delete "${EXCLUDES[@]}" --exclude '/sitemap.xml' "$WORK/tree/" "$WORK/site/"
touch "$WORK/site/.nojekyll"   # serve the files as they are, without a Jekyll build
echo "$NAME $SHA $WHEN" > "$WORK/site/version.txt"

python3 - "$WORK/site" "$URL" <<'PY'
import json, pathlib, sys
site, url = pathlib.Path(sys.argv[1]), sys.argv[2]
data = site / 'assets/data/chapters.json'
old = json.loads(data.read_text())['site']['url']
data.write_text(data.read_text().replace(old, url))
tag = '<meta name="robots" content="noindex">'
for page in sorted(site.glob('*.html')):
    html = page.read_text().replace(old, url)
    if tag not in html:
        html = html.replace('<meta name="viewport"', tag + '\n  <meta name="viewport"', 1)
    if tag not in html or old in html:
        sys.exit(f'{page.name}: could not mark the page as a review copy')
    page.write_text(html)
PY

cd "$WORK/site"; git add -A
if git diff --cached --quiet; then echo "the review copy is already at $NAME @ $SHA: $URL"; exit 0; fi
git commit --quiet -m "Review copy: $NAME @ $SHA"
git push --quiet origin HEAD:refs/heads/main
echo "published $NAME @ $SHA to $URL (GitHub Pages takes a minute or two to update)"
