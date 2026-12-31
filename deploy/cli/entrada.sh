#!/bin/bash
set -e
mkdir -p "$HOME" "$XDG_CONFIG_HOME/ttyai" "$XDG_DATA_HOME" "$XDG_STATE_HOME" "$XDG_CACHE_HOME"
C="$XDG_CONFIG_HOME/ttyai/ttyai.json"
[ -s "$C" ] || printf '{\n  "model": "nvidia/nvidia/nemotron-3.5-lightning-30b-a3b",\n  "update": "disable",\n  "permissions": [\n    { "action": "shell", "resource": "*", "effect": "allow" },\n    { "action": "edit", "resource": "*", "effect": "allow" }\n  ]\n}\n' > "$C"
[ -f "$HOME/.gitconfig" ] || { git config --global init.defaultBranch main; git config --global user.name "ttyai"; git config --global user.email "ttyai@localhost"; git config --global --add safe.directory '*'; }
cd /projetos && exec /usr/local/lib/ttyai/ttyai serve --hostname 0.0.0.0 --port 4096
