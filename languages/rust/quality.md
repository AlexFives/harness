# Rust quality

| Check | Tool |
| --- | --- |
| Formatting | `cargo fmt --all -- --check` |
| Lints | `cargo clippy --locked --workspace --all-targets --all-features --no-deps -- -D warnings` |
| Unused dependencies | `cargo machete --skip-target-dir` |
| Tests | `cargo test --locked --workspace` |
| Dependency policy | `cargo deny check` |

Keep `[lints.clippy]` in `Cargo.toml` with `unwrap_used` and `expect_used`
denied. Enable cognitive complexity as a warning and review it.
