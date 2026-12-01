#!/usr/bin/env sh
set -eu

list=$(mktemp)
trap 'rm -f "$list"' EXIT

find . \
    -name node_modules -prune -o \
    -name .git -prune -o \
    -name .mise -prune -o \
    \( -name 'compose.yml' -o -name 'compose.yaml' \) -type f -print > "$list"

status=0
while IFS= read -r file; do
    docker compose -f "$file" config -q || status=1
done < "$list"
exit "$status"
