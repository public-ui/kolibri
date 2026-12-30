#!/usr/bin/env bash
# Runs safe-publish.sh against mocked npm/pnpm binaries and pins its skip behaviour.
# Usage: bash scripts/safe-publish.test.sh
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/safe-publish.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
BIN="$WORK/bin"
PKGDIR="$WORK/pkg"
mkdir -p "$BIN" "$PKGDIR"
printf '{"name":"@acme/test-pkg","version":"1.2.3"}' > "$PKGDIR/package.json"

cat > "$BIN/npm" <<'EOF'
#!/usr/bin/env bash
echo "npm $*" >> "$CALLS"
case "$1" in
	view)
		if [ "${3:-}" = "dist-tags" ]; then
			[ "${NPM_MOCK_HAS_DEV_TAG:-}" = "true" ] && echo '{"dev":"1.2.3"}' || echo '{}'
			exit 0
		fi
		[ "${NPM_MOCK_VERSION_EXISTS:-}" = "true" ] && exit 0 || exit 1 ;;
	dist-tag) [ "${NPM_MOCK_TAGFAIL:-}" = "true" ] && exit 1 || exit 0 ;;
esac
exit 0
EOF

cat > "$BIN/pnpm" <<'EOF'
#!/usr/bin/env bash
echo "pnpm $*" >> "$CALLS"
if [ -n "${PNPM_MOCK_CONFLICT:-}" ]; then
	echo "npm error 403 Cannot publish over the previously published versions: 1.2.3."
	exit 1
fi
exit 0
EOF
chmod +x "$BIN/npm" "$BIN/pnpm"

FAILED=0

# Runs one scenario: cwd is the package dir, PATH resolves npm/pnpm to the mocks.
run_scenario() {
	local LABEL="$1" EXPECTED_EXIT="$2"
	shift 2
	: > "$WORK/calls.log"
	local OUTPUT EXIT_CODE
	OUTPUT="$(
		cd "$PKGDIR" && PATH="$BIN:$PATH" CALLS="$WORK/calls.log" \
			bash "$SCRIPT" --access public --no-git-checks --tag "$TAG_ARG" ${EXTRA_ARGS:-}
	)" && EXIT_CODE=0 || EXIT_CODE=$?
	if [ "$EXIT_CODE" -ne "$EXPECTED_EXIT" ]; then
		echo "❌ $LABEL: exit $EXIT_CODE, expected $EXPECTED_EXIT"
		echo "$OUTPUT"
		FAILED=1
		return
	fi
	for assertion in "$@"; do
		case "$assertion" in
			out:*) grep -q "${assertion#out:}" <<<"$OUTPUT" || { echo "❌ $LABEL: output misses ${assertion#out:}"; echo "$OUTPUT"; FAILED=1; return; } ;;
			no-pnpm) grep -q '^pnpm ' "$WORK/calls.log" && { echo "❌ $LABEL: pnpm must not run"; cat "$WORK/calls.log"; FAILED=1; return; } ;;
			has:*) grep -q "${assertion#has:}" "$WORK/calls.log" || { echo "❌ $LABEL: calls miss ${assertion#has:}"; cat "$WORK/calls.log"; FAILED=1; return; } ;;
			lacks:*) grep -q "${assertion#lacks:}" "$WORK/calls.log" && { echo "❌ $LABEL: calls must not contain ${assertion#lacks:}"; cat "$WORK/calls.log"; FAILED=1; return; } ;;
		esac
	done
	echo "✅ $LABEL"
}

# 1: version already on npm – the case a repeated run hits; skips without uploading and re-points the tag.
NPM_MOCK_VERSION_EXISTS=true EXTRA_ARGS= TAG_ARG=v6-next \
	run_scenario "existing version skips and sets tag" 0 \
		"out:already exists" "out:Dist-tag 'v6-next'" no-pnpm \
		"has:npm dist-tag add @acme/test-pkg@1.2.3 v6-next"

# 2: dry run must not touch dist-tags at all.
NPM_MOCK_VERSION_EXISTS=true EXTRA_ARGS=--dry-run TAG_ARG=v6-next \
	run_scenario "dry run skips without tag change" 0 \
		"out:already exists" no-pnpm "lacks:dist-tag add"

# 3: dev builds remove their tag when skipping; a missing tag is tolerated.
NPM_MOCK_VERSION_EXISTS=true NPM_MOCK_HAS_DEV_TAG=true EXTRA_ARGS= TAG_ARG=dev \
	run_scenario "dev skip removes stale tag" 0 \
		"out:Removed 'dev' dist-tag" no-pnpm "has:npm dist-tag rm @acme/test-pkg dev" "lacks:dist-tag add"

# 4: dev skip without a stale tag removes nothing and stays green.
NPM_MOCK_VERSION_EXISTS=true EXTRA_ARGS= TAG_ARG=dev \
	run_scenario "dev skip without stale tag" 0 \
		"out:No 'dev' dist-tag" no-pnpm "lacks:dist-tag rm" "lacks:dist-tag add"

# 5: a present dev tag that cannot be removed must fail the run loudly instead of lying about it.
NPM_MOCK_VERSION_EXISTS=true NPM_MOCK_HAS_DEV_TAG=true NPM_MOCK_TAGFAIL=true EXTRA_ARGS= TAG_ARG=dev \
	run_scenario "failing dev tag removal fails loudly" 1 \
		"out:Failed to remove 'dev' dist-tag"

# 6: missing version publishes normally.
NPM_MOCK_VERSION_EXISTS=false EXTRA_ARGS= TAG_ARG=v6-next \
	run_scenario "missing version publishes" 0 \
		"has:pnpm publish --access public --no-git-checks --tag v6-next" "lacks:dist-tag add"

# 7: publish conflict between check and upload still ends as a skip.
NPM_MOCK_VERSION_EXISTS=false PNPM_MOCK_CONFLICT=true EXTRA_ARGS= TAG_ARG=v6-next \
	run_scenario "race conflict skips" 0 \
		"out:already exists"

# 8: a failing dist-tag re-point must fail the run loudly instead of ending green.
NPM_MOCK_VERSION_EXISTS=true NPM_MOCK_TAGFAIL=true EXTRA_ARGS= TAG_ARG=v6-next \
	run_scenario "failing tag re-point fails loudly" 1 \
		"out:Failed to set dist-tag"


# 9: the version reaches git only after the publish, so a failed run can be repeated with the same selection.
ROOT="$(dirname "$SCRIPT")/.."
WORKFLOW="$ROOT/.github/workflows/publish.yml"
PUBLISH_LINE="$(grep -n 'name: Publish all packages' "$WORKFLOW" | cut -d: -f1)"
FIRST_PUSH_LINE="$(grep -nE 'git push (-|origin)' "$WORKFLOW" | head -n 1 | cut -d: -f1)"
if grep -q 'git push' "$ROOT/scripts/version.mjs" || [ "${FIRST_PUSH_LINE:-0}" -le "$PUBLISH_LINE" ]; then
	echo "❌ version is pushed before the publish"
	FAILED=1
else
	echo "✅ version is pushed after the publish"
fi

if [ "$FAILED" -ne 0 ]; then
	exit 1
fi
echo "All scenarios passed."
