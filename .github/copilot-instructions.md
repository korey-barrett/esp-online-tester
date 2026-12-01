# Copilot instructions

This repository is a mixed Rust/WebAssembly emulator and buildless static
product platform. Read `AGENTS.md` and `CONTRIBUTING.md` before changing code.
Do not weaken product-specific support boundaries or infer runtime compatibility
from a 3D model, configuration success, or a queued input.

## Repository rules

- Preserve buildless static deployment under a GitHub Pages repository subpath.
  Runtime assets must be local or explicitly declared firmware sources.
- Human, agent API and iframe users share the same runtime. Verify firmware
  execution through serial output, a real framebuffer, or another observable
  result rather than only a preview or input receipt.
- Products with a declared TF/microSD slot start with a prepared 64 MiB FAT32
  card. Preserve existing card data and only expose guest mounting on a board
  whose SD transport is independently implemented.
- Product, accessory and firmware catalog changes need truthful support labels,
  source evidence, schema validation and relevant tests.
- Add or refresh product models and firmware through
  `skills/esp-product-onboarding/SKILL.md`; operate and test the running
  platform through `skills/esp-online-tester/SKILL.md`.
- Keep `AGENTS.md` and `CONTRIBUTING.md` as the source of repository policy.
  Follow existing dense Rust style and `Code style` in `CONTRIBUTING.md`.
  Never run rustfmt over whole Rust files.

## Validation

For platform changes, run the smallest relevant `node --test` platform tests.
The standard core platform contract is:

```sh
node --test tools/platform-config-test.mjs tools/platform-runtime-test.mjs tools/platform-input-test.mjs tools/platform-view-test.mjs
```

UI changes need a real browser check. Fetch ROMs/WASM assets before runtime
tests as documented in `docs/platform/README.md`.

For Rust changes use the newest stable toolchain and repository CI checks:

```sh
rustup update stable
rustup target add wasm32-unknown-unknown
cargo clippy --workspace --all-targets -- -D warnings
cargo clippy --release --target wasm32-unknown-unknown -p esp32sim-wasm --features jit-tests -- -D warnings
ESP32SIM_ROM_DIR=$PWD/roms cargo test --release --workspace -- --include-ignored --skip external_
```

Run `tools/wasm-build.sh` after emulator or WASM-facing changes. Register,
interrupt, clock, and bit values require Espressif header/ESP-IDF version
citations; guest-controlled values must not panic the emulator.

After changes are complete and necessary checks pass, commit and push this
repository to `origin/main` unless the user explicitly requests otherwise.
