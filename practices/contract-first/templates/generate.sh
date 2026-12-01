#!/usr/bin/env sh
set -eu

# Contract artifacts: TypeSpec, OpenAPI, TS types, and the server.
# Without arguments it updates artifacts; with --check it compares them with
# the source.

# shellcheck disable=SC1007  # CDPATH= clears CDPATH for cd, not an empty assignment.
contracts_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
root=$(dirname "$contracts_dir")
crate_name=${HARNESS_CONTRACT_CRATE:-app-http-api}
openapi="$contracts_dir/openapi.yaml"

# Paths from the environment are relative to the project root.
project_path() {
    case $1 in
        /*) printf '%s\n' "$1" ;;
        *) printf '%s\n' "$root/$1" ;;
    esac
}

ts_schema=$(project_path "${HARNESS_TS_SCHEMA:-frontend/src/api/schema.d.ts}")
rust_server=$(project_path "${HARNESS_RUST_SERVER:-backend/generated/app-http-api}")

mode=generate
case ${1:-} in
    --check) mode=check ;;
    "") ;;
    *)
        echo "usage: $0 [--check]" >&2
        exit 2
        ;;
esac

output=$(mktemp -d)
trap 'rm -rf -- "$output"' EXIT

cd "$contracts_dir"

if [ "$mode" = check ]; then
    pnpm exec tsp format . --check
else
    pnpm exec tsp format .
fi

pnpm exec tsp compile . --output-dir "$output"
redocly lint --extends spec "$output/openapi.yaml"
pnpm exec openapi-typescript "$output/openapi.yaml" -o "$output/schema.d.ts"
(
    cd "$output"
    oas3-gen generate server-mod -i openapi.yaml -o "$crate_name" --workspace
)

if [ -f "$contracts_dir/postprocess-rust-server.mjs" ]; then
    node "$contracts_dir/postprocess-rust-server.mjs" "$output/$crate_name/src/types.rs"
fi

if [ "$mode" = check ]; then
    diff -u "$openapi" "$output/openapi.yaml"
    diff -u "$ts_schema" "$output/schema.d.ts"
    diff -ru "$rust_server" "$output/$crate_name"
else
    mkdir -p "$(dirname "$ts_schema")" "$(dirname "$rust_server")"
    cp "$output/openapi.yaml" "$openapi"
    cp "$output/schema.d.ts" "$ts_schema"
    rm -rf -- "$rust_server"
    mv "$output/$crate_name" "$rust_server"
fi
