#!/usr/bin/env sh
set -eu

list=$(mktemp)
trap 'rm -f "$list"' EXIT

find . \
    -name node_modules -prune -o \
    -name .git -prune -o \
    -name target -prune -o \
    -name .mise -prune -o \
    -name 'Dockerfile*' -type f -print > "$list"

status=0
while IFS= read -r file; do
    hadolint "$file" || status=1
done < "$list"
exit "$status"
