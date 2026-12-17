# Runner Kode

A multi-language code runner plugin for [Acode](https://acode.app/). It runs source files through AcodeX/Termux and provides a floating **Run** button inside the editor.

## Features

- Run supported source files directly from Acode.
- Floating Run button and Acode side Run button.
- Automatic language detection by file extension.
- Python, JavaScript/Node.js, TypeScript, PHP, Rust, Java, Kotlin, C, C++, SQL (SQLite), and many more.
- Safe handling for Android Storage Access Framework (SAF) paths.
- Configurable interpreter and compiler commands.
- Rust Cargo project detection.

## Supported Extensions

```text
.py .pyw
.js .mjs .cjs
.ts .mts .cts
.php
.rb
.pl .pm
.lua
.sh .bash .zsh
.go
.rs
.java
.kt .kts
.c
.cpp .cxx .cc
.swift
.dart
.r .R
.hs .lhs
.scala .sc
.zig
.nim
.jl
.ex .exs
.clj .cljs .cljc
.ml .mli
.groovy .gvy
.sql
.erl .escript
.pro .prolog
.rkt
.scm
.lisp .lsp .cl
.tcl
```

## Requirements

- Acode with a compatible version (minimum version code: 316).
- AcodeX/Termux configured so the plugin can execute terminal commands.
- The interpreter or compiler for the language you want to run.

Example basic Termux setup:

```sh
pkg update -y
pkg install -y python nodejs-lts php rust openjdk-17 clang kotlin ruby perl lua go sqlite
```

Some languages require additional packages or manual installation. For TypeScript, for example:

```sh
npm install -g tsx
```

## SQL (SQLite)

SQL files use SQLite, not MySQL or PostgreSQL syntax.

- Default database: `:memory:` (temporary).
- To persist data, change the **SQL database** setting to a database file path.
- Install SQLite in Termux with `pkg install sqlite`.

## Rust and Cargo

When a `Cargo.toml` is found in the parent path, Runner Kode can use Cargo for files in a Cargo project. Standalone Rust files continue to use `rustc`. This behavior can be changed in plugin settings.

## Development

1. Fork this repository.
2. Clone your fork.
3. Make your changes.
4. Test the plugin in Acode with the required Termux toolchains.
5. Open a Pull Request with a clear description of the change.

Before submitting changes, keep `plugin.json` version and the `VERSION` constant in `main.js` synchronized.

## Publishing

Release and Acode Plugin Store publishing instructions are documented in [PUBLISHING.md](PUBLISHING.md). The publishing workflow reads the `ACODE_API_KEY` from GitHub Actions Secrets. Never commit API keys or other credentials.

## License

This project is licensed under the [MIT License](LICENSE).
