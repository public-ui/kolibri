#!/usr/bin/env bash
# Wraps pnpm publish: skips versions that already exist on npm, fails on everything else.
# For dev builds, removes the dist-tag after publishing so the version exists
# on npm but is not reachable via any tag.
set -euo pipefail

DRY_RUN=false
TAG_VALUE=""
PREV=""
for arg in "$@"; do
  [ "$PREV" = "--tag" ] && TAG_VALUE="$arg"
  [ "$arg" = "--dry-run" ] && DRY_RUN=true
  PREV="$arg"
done

PKG=$(node -p "require('./package.json').name")
VERSION=$(node -p "require('./package.json').version")

# The registry reports an already-published version with varying error codes
# (409 conflict, 403 previously published, 404 also for revoked tokens), so
# existence is checked up front instead of matching the error.
if npm view "$PKG@$VERSION" version >/dev/null 2>&1; then
  echo "⚠️ Publish skipped – $PKG@$VERSION already exists"
  if [ "$DRY_RUN" = false ]; then
    if [ "$TAG_VALUE" = "dev" ]; then
      # A failed run can leave the 'dev' tag behind. A missing tag is the normal case
      # here; a present tag that cannot be removed fails the run loudly, like the
      # regular-tag re-point above.
      if npm view "$PKG" dist-tags --json 2>/dev/null | grep -q '"dev"'; then
        npm dist-tag rm "$PKG" dev 2>/dev/null \
          && echo "🗑️ Removed 'dev' dist-tag from $PKG" \
          || {
            echo "⚠️ Failed to remove 'dev' dist-tag from $PKG"
            exit 1
          }
      else
        echo "ℹ️ No 'dev' dist-tag on $PKG"
      fi
    elif [ -n "$TAG_VALUE" ]; then
      npm dist-tag add "$PKG@$VERSION" "$TAG_VALUE" 2>/dev/null \
        && echo "🏷️ Dist-tag '$TAG_VALUE' points to $PKG@$VERSION" \
        || {
          echo "⚠️ Failed to set dist-tag '$TAG_VALUE' on $PKG@$VERSION"
          exit 1
        }
    fi
  fi
  exit 0
fi

OUTPUT=$(pnpm publish "$@" 2>&1) && EXIT_CODE=0 || EXIT_CODE=$?
echo "$OUTPUT"

if [ $EXIT_CODE -ne 0 ]; then
  echo "$OUTPUT" | grep -qE "already exists|previously published|E409|409 Conflict|EPUBLISHCONFLICT" \
    && echo "⚠️ Publish skipped – package already exists" \
    || exit 1
fi

if [ "$TAG_VALUE" = "dev" ] && [ "$EXIT_CODE" = "0" ] && [ "$DRY_RUN" = false ]; then
  npm dist-tag rm "$PKG" dev 2>/dev/null && echo "🗑️ Removed 'dev' dist-tag from $PKG" || true
fi
