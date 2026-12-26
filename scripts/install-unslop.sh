#!/usr/bin/env bash
set -euo pipefail

revision=7b01aa91a3f0074dadc00d6d4b3d098ab12dcbfd
skill_home="${CODEX_HOME:-$HOME/.codex}/skills"
if [[ -f "$skill_home/unslop/SKILL.md" ]] || [[ -f .agents/skills/unslop/SKILL.md ]]; then
  printf '%s\n' 'Unslop already exists. Verify its revision before updating.'
  exit 0
fi
installer="$skill_home/.system/skill-installer/scripts/install-skill-from-github.py"
if [[ -f "$installer" ]]; then
  exec python3 "$installer" --repo heydamir/unslop --ref "$revision" --path skills/unslop
fi
temporary=$(mktemp -d)
trap 'rm -rf -- "$temporary"' EXIT
git clone https://github.com/heydamir/unslop.git "$temporary/upstream"
git -C "$temporary/upstream" checkout --detach "$revision"
test "$(git -C "$temporary/upstream" rev-parse HEAD)" = "$revision"
mkdir -p .agents/skills
test ! -e .agents/skills/unslop
cp -R "$temporary/upstream/skills/unslop" .agents/skills/unslop
