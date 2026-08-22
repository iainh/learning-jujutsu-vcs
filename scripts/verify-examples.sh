#!/usr/bin/env bash
set -euo pipefail

if ! command -v jj >/dev/null 2>&1; then
  echo "error: jj is not installed or not on PATH" >&2
  exit 1
fi

case "$(jj --version)" in
  "jj 0.44.0"*) ;;
  *)
    echo "error: examples are pinned to jj 0.44.0; found $(jj --version)" >&2
    exit 1
    ;;
esac

root="$(mktemp -d)"
trap 'rm -rf "$root"' EXIT

export XDG_CONFIG_HOME="$root/config"
mkdir -p "$XDG_CONFIG_HOME/jj"
cat > "$XDG_CONFIG_HOME/jj/config.toml" <<'EOF'
[user]
name = "Guide Learner"
email = "learner@example.com"

[ui]
color = "never"
EOF

repo="$root/lab"
jj git init "$repo" >/dev/null
cd "$repo"

printf 'one\n' > story.txt
jj describe -m "Base" >/dev/null
base_change="$(jj log -r @ --no-graph -T 'change_id')"
base_commit="$(jj log -r @ --no-graph -T 'commit_id')"
jj describe -m "Base revised" >/dev/null
test "$(jj log -r @ --no-graph -T 'change_id')" = "$base_change"
test "$(jj log -r @ --no-graph -T 'commit_id')" != "$base_commit"

jj new -m "Left" >/dev/null
printf 'left\n' > story.txt
jj new 'subject(exact:"Base revised")' -m "Right" >/dev/null
printf 'right\n' > story.txt

jj new 'subject(exact:"Left")' 'subject(exact:"Right")' -m "Merge both" >/dev/null 2>&1
test "$(jj log -r 'conflicts()' --no-graph -T 'description.first_line()')" = "Merge both"

printf 'left + right\n' > story.txt
jj status >/dev/null
test -z "$(jj log -r 'conflicts()' --no-graph -T 'description.first_line()')"

jj bookmark create combined -r @ >/dev/null
test "$(jj log -r combined --no-graph -T 'description.first_line()')" = "Merge both"

jj abandon 'subject(exact:"Right")' >/dev/null 2>&1
test -z "$(jj log -r 'subject(exact:"Right")' --no-graph -T 'description.first_line()')"
jj undo >/dev/null
test "$(jj log -r 'subject(exact:"Right")' --no-graph -T 'description.first_line()')" = "Right"

test "$(jj log -r '@-' --no-graph -T 'description.first_line() ++ "\n"' | wc -l)" -eq 2
test "$(jj log -r 'mine() & mutable() & ~empty()' --no-graph -T 'description.first_line() ++ "\n"' | wc -l)" -ge 3

echo "Verified Jujutsu 0.44.0 guide examples."
