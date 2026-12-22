#!/bin/bash
# Point the website at a published release: version, links, SHA-256, .dmg size.
#
#   scripts/update_release.sh 1.0.1
#
# The version is explicit because GitHub's /releases/latest can keep pointing
# at the previous release for a minute or more after publishing.
#
# Downloads the public .dmg and hashes it, so it fails if the release is not
# out yet or does not match its SHA256SUMS.txt. Only edits files. Runs from
# .github/workflows/update-website.yml on every release; when run by hand, review with
# `git diff`, then commit and push.
set -euo pipefail

cd "$(dirname "$0")/.."
RELEASES="https://github.com/JiggleLikeMe/jigglelikeme.github.io/releases"
FILES=(index.html README.md .github/ISSUE_TEMPLATE/bug_report.yml)

die() { echo "error: $*" >&2; exit 1; }

VERSION="${1:-}"
[[ -n "$VERSION" ]] || die "usage: scripts/update_release.sh <version>"
VERSION="${VERSION#v}"
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "bad version: $VERSION"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
DMG="JiggleLikeMe-$VERSION.dmg"

for f in "$DMG" SHA256SUMS.txt; do
  curl -fsSL -o "$TMP/$f" "$RELEASES/download/v$VERSION/$f" || die "v$VERSION is not public yet, or GitHub still caches the 404; retry in a minute ($f)"
done

SHA="$(shasum -a 256 "$TMP/$DMG" | cut -d' ' -f1)"
grep -qF "$SHA  $DMG" "$TMP/SHA256SUMS.txt" || die "$DMG does not match SHA256SUMS.txt"
SIZE="$(wc -c < "$TMP/$DMG" | awk '{ printf "%.1f", $1 / 1048576 }')"

VERSION="$VERSION" SHA="$SHA" SIZE="$SIZE" perl -pi -e '
  my $n = qr/\d+\.\d+\.\d+/;
  s/\bv$n\b/v$ENV{VERSION}/g;
  s/(JiggleLikeMe-|Jiggle Like Me |e\.g\., )$n/$1$ENV{VERSION}/g;
  s/\b[0-9a-f]{64}\b/$ENV{SHA}/g;
  s/\b\d+\.\d+ MB\b/$ENV{SIZE} MB/g;
' "${FILES[@]}"

# Catch markup changes that the patterns above no longer match.
[[ "$(grep -oF "$SHA" index.html | wc -l)" -eq 2 ]] || die "index.html: expected the SHA-256 twice"
grep -qF "$SHA  $DMG" README.md || die "README.md: SHA-256 line not updated"
grep -qF "/download/v$VERSION/$DMG" index.html || die "index.html: download link not updated"

echo "Website points at v$VERSION ($SIZE MB, $SHA)"
git diff --stat -- "${FILES[@]}"
