# Runner Kode

## Version 0.5.1

Publish-safe cleanup for the Acode plugin listing.

Changes:

- Reduced manifest keywords to a concise list.
- Removed bundled example files from the release ZIP.
- Removed empty author email from `plugin.json`.
- Kept all language runner logic from v0.5.0.
- Kept floating Run button and safe SAF path handling.

This version is intended for publishing/update upload.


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
```

## Recommended Basic Packages

```sh
pkg update -y
pkg install -y python nodejs-lts php rust openjdk-17 clang kotlin ruby perl lua go
```

Extra languages may require additional packages or manual installation depending on your Termux repository.

For TypeScript, a common setup is:

```sh
npm install -g tsx
```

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
