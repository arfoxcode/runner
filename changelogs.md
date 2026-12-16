# Changelog

## 0.7.0

- Rust now uses Cargo automatically when the file belongs to a Cargo project.
- The nearest `Cargo.toml` above the file is used. The file must be inside `src/` or `examples/`, otherwise plain `rustc` is used (scratch files next to a project are not hijacked by it).
- `src/bin/<name>` runs `cargo run --bin <name>`, `examples/<name>` runs `cargo run --example <name>`.
- Other `src/` files run the package's main binary. If the package has extra binaries in `src/bin` and no `default-run`, the package-named binary is used.
- Projects on shared storage (`/sdcard`, `/storage`) build into `$TMPDIR` because binaries cannot be executed from shared storage.
- Added settings: `Rust: use Cargo when Cargo.toml is found` (on by default) and `Cargo command`.
- Added Cargo to the toolchain check.
- Standalone Rust files and temporary SAF copies still use `rustc`, exactly as before.

## 0.6.0

- Added SQL support, executed with SQLite (`.sql`).
- SQL runs with `sqlite3 -bail -header -column`, so errors stop the script and SELECT results are shown as a table.
- Added `SQL database` setting: `:memory:` (default) or a path to a `.db` file.
- Added Erlang (`.erl`, `.escript`, runs with `escript`).
- Added Prolog (`.pro`, `.prolog`, runs with `swipl`). `.pl` stays mapped to Perl.
- Added Racket (`.rkt`), Scheme (`.scm`, Guile), Common Lisp (`.lisp`, `.lsp`, `.cl`, SBCL), and Tcl (`.tcl`).
- Added command settings for every new language.
- Toolchain check now includes the new languages and prints the install hint when a tool is missing.
- The "Unsupported file" message now lists every supported language automatically.
- Termux setup command now includes `sqlite`.
- Existing languages and run commands are unchanged.

## 0.5.1

- Publish-safe cleanup for Acode upload.
- Reduced plugin manifest keywords.
- Removed bundled example files from the ZIP.
- Removed empty author email field.
- Kept v0.5.0 expanded language support.
- Kept floating Run button and safe SAF path handling.


## 0.5.0

- Expanded language support.
- Added TypeScript, Ruby, Perl, Lua, Shell, Bash, Zsh, Go, Swift, Dart, R, Haskell, Scala, Zig, Nim, Julia, Elixir, Clojure, OCaml, and Groovy.
- Added command settings for the new language runners.
- Expanded toolchain check output.
- Updated README with new supported extensions.
- Kept floating Run button behavior from v0.4.x.
- Kept safe SAF path handling and base64 temporary source execution.


## 0.4.9

- Cleaned up toolchain check output.
- Replaced literal `\n` output with proper `printf` formatting.
- Captured Java version output from stderr.
- Added clearer missing-package hints.
- Kept global hold-to-move support.
- Kept tap-to-run fallback logic.


## 0.4.8

- Fixed hold-to-move not moving the floating button.
- Added global document-level movement listeners.
- Movement now supports `pointermove`, `touchmove`, and `mousemove`.
- Release now supports `pointerup`, `touchend`, and `mouseup`.
- Kept tap-to-run fallback logic from v0.4.7.
- Kept duplicate-run guard.


## 0.4.7

- Added multiple fallback run triggers for the floating button.
- Run can now be triggered through `click`, `pointerup`, `touchend`, or `mouseup`.
- Added run guard to prevent duplicate execution.
- Changed `touch-action` from `none` to `manipulation`.
- Added capture-mode click handling.
- Kept hold-to-move behavior.


## 0.4.6

- Fixed floating button tap/click not running files.
- Changed primary run action back to normal `click`.
- Kept hold-to-move behavior with pointer events.
- Removed default-preventing behavior from normal tap start.
- Added `touchend` fallback for unreliable WebView click synthesis.
- Movement release suppresses the next click to prevent accidental run.


## 0.4.5

- Changed floating button movement from direct drag to hold-to-move.
- Tap now runs the current file more reliably.
- Hold for about 420ms to enter move mode.
- Releasing after movement no longer triggers run.
- Double tap reset remains available.
- Prevented accidental button movement during normal tap-to-run.


## 0.4.4

- Fixed draggable floating button not running files when tapped.
- Moved tap-to-run handling from normal `click` to `pointerup`.
- Dragging the button no longer triggers run.
- Double tap reset remains available.
- Blocked synthetic click events to prevent duplicate runs.


## 0.4.3

- Added draggable floating `▶ Run` button.
- Saved floating button position with `localStorage`.
- Added double tap reset for the floating button position.
- Clamped floating button position inside the visible screen.
- Kept safe SAF path handling.
- Kept base64 temporary source execution.


## 0.4.2

- Fixed startup-breaking JavaScript syntax error in `main.js`.
- Removed unsafe `${TMPDIR:-/tmp}` shell expansion from JavaScript template literal.
- Temporary source debug path now prints `$RK_FILE` safely from the shell.
- Kept floating Run button, AcodeX/Termux execution, SAF protection, and base64 temporary source mode.


## 0.4.1

Public release cleanup.

- Improved plugin description for Acode listing.
- Rewrote README in clear English.
- Simplified changelog for public distribution.
- Kept restored floating Run button.
- Kept safe temporary source execution.
- Kept Android SAF path protection.
- Kept support for Python, JavaScript/Node.js, PHP, Rust, Java, Kotlin, C, and C++.

## 0.4.0

- Restored and forced the floating Run button for better reliability.
- Fixed old cached settings that could keep the floating button hidden.
- Floating Run button now appears for active editor files.
- Added delayed recreation check for Acode layout reloads.
- Kept base64 temporary source execution.
- Kept relative path protection.

## 0.3.8

- Fixed relative filename execution.
- Direct execution now requires an absolute terminal path.
- Relative paths now use temporary source mode.

## 0.3.7

- Replaced heredoc temporary source writing with base64 decoding.
- Fixed SAF encoded filename handling.
- Preserved source file extensions in temporary files.

## 0.3.0

- Renamed plugin display name to Runner Kode.
- Added support for PHP, Rust, Java, Kotlin, C, and C++.
- Added language-aware compile-and-run commands.

## 0.2.0

- Added native/side Run button support.
- Added command palette actions.
- Added plugin panel.

## 0.1.0

- Initial release.
- Added Python and Node.js execution through AcodeX.
