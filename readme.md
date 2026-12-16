# Runner Kode

## Version 0.7.0

New in this version:

- **Rust projects run with Cargo** when a `Cargo.toml` is found (see "Rust and Cargo" below).

## Version 0.6.0

Previous version:

- **SQL support** through SQLite (`.sql`).
- Erlang, Prolog, Racket, Scheme, Common Lisp, and Tcl.
- New command settings for every new language.

Runner Kode is a multi-language code runner plugin for Acode. It runs source files through AcodeX/Termux and provides a floating **Run** button inside the editor.

## Version 0.5.0

This version expands supported languages beyond Python, JavaScript, PHP, Rust, Java, Kotlin, C, and C++.

New language support includes:

- TypeScript
- Ruby
- Perl
- Lua
- Shell / Bash / Zsh
- Go
- Swift
- Dart
- R
- Haskell
- Scala
- Zig
- Nim
- Julia
- Elixir
- Clojure
- OCaml
- Groovy

Not every language is guaranteed to be available on every Termux setup. Runner Kode only provides the command mapping. The required interpreter/compiler must still be installed.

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

## Recommended Basic Packages

```sh
pkg update -y
pkg install -y python nodejs-lts php rust openjdk-17 clang kotlin ruby perl lua go sqlite
```

Extra languages may require additional packages or manual installation depending on your Termux repository.

For TypeScript, a common setup is:

```sh
npm install -g tsx
```

## Rust and Cargo

Runner Kode looks for the nearest `Cargo.toml` above the open file.

| Open file | Command |
|---|---|
| `src/main.rs` or any other file in `src/` | `cargo run` (main binary) |
| `src/bin/foo.rs` or `src/bin/foo/main.rs` | `cargo run --bin foo` |
| `examples/foo.rs` | `cargo run --example foo` |
| anywhere else, or no `Cargo.toml` | `rustc file.rs` (as before) |

- If the package has extra binaries in `src/bin` and no `default-run`, the binary named after the package is used.
- Projects under `/sdcard` or `/storage` build into `$TMPDIR/runner-kode/cargo/`, because binaries cannot run from shared storage.
- Turn the behaviour off with **Rust: use Cargo when Cargo.toml is found**.
- Cargo is included in `pkg install rust`.
- Workspaces with several `[[bin]]` entries that are not in `src/bin` may need `default-run` in `Cargo.toml`.

## SQL (SQLite)

`.sql` files are executed with the `sqlite3` command-line tool:

```sh
sqlite3 -bail -header -column ":memory:" < file.sql
```

- Default database is `:memory:`, so nothing is left behind after a run.
- Set **SQL database** in plugin settings to a `.db` file path to keep data between runs.
- `-bail` stops at the first error. `-header -column` prints SELECT results as a readable table.
- This is SQLite syntax. MySQL/PostgreSQL-only syntax (for example `AUTO_INCREMENT` or `ENGINE=InnoDB`) will fail.
- Install: `pkg install sqlite`

## Notes on the new languages

- **Erlang** runs through `escript`, so the file must define `main/1`.
- **Prolog** is loaded with `swipl -q -t halt`. Use `:- initialization(main).` to run code. The `.pl` extension stays reserved for Perl, use `.pro` or `.prolog`.
- **Common Lisp** runs with `sbcl --script`.
- Availability of Erlang, Prolog, Racket, Guile, SBCL, and Tcl depends on your Termux repository.

## How Runner Kode Executes Files

Runner Kode runs direct paths when Termux can access them:

```text
/sdcard/Projects/main.py
$HOME/project/main.py
~/project/main.py
```

When Acode provides an Android SAF path or only a relative filename, Runner Kode writes the editor content into:

```text
${TMPDIR:-/tmp}/runner-kode/source/
```

Then it runs that temporary file.

This avoids common Termux path errors such as:

```text
python3: can't open file '/data/data/com.termux/files/home/main.py'
```

## Notes

- Best for single-file scripts and small experiments.
- Large projects using npm scripts, Cargo, Gradle, Maven, CMake, Make, or custom build systems are not detected automatically yet.
- Compiled languages use temporary build output under `${TMPDIR:-/tmp}/runner-kode/`.
- Missing interpreter/compiler errors mean the language toolchain is not installed, not that Runner Kode failed.
- Commands can be changed in plugin settings.

## Author

Created by **arfoxcode**.
