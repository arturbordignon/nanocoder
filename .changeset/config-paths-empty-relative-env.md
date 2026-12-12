---
"@nanocollective/nanocoder": patch
---

An empty `APPDATA` or `XDG_CONFIG_HOME` now counts as unset, so the config and data directories fall back to the home-folder default instead of a `nanocoder` folder in the current directory. The VS Code extension, which finds the CLI through the same directory, follows the same rule. A relative `NANOCODER_CONFIG_DIR`, `NANOCODER_DATA_DIR` or `NANOCODER_LOG_DIR` is resolved against the directory Nanocoder was started in, so it no longer moves when the daemon changes into a project. Closes #2692.
