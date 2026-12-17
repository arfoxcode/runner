(function () {
  const PLUGIN_ID = "com.arfoxcode.runner_python_node";
  const VERSION = "0.7.1";
  const FORCE_FLOATING_BUTTON_MIGRATION = true;
  const FLOATING_POS_KEY = "runner-kode-floating-position";

  const COMMAND_RUN_AUTO = "runner-kode.run-current";
  const COMMAND_RUN_PYTHON = "runner-kode.run-python";
  const COMMAND_RUN_NODE = "runner-kode.run-node";
  const COMMAND_OPEN_PANEL = "runner-kode.open-panel";
  const SIDEBAR_ID = "runner_kode_sidebar";
  const FLOATING_BUTTON_ID = "runner-kode-floating-run";

  const LANGUAGE_BY_EXT = {
    py: "python",
    pyw: "python",

    js: "node",
    mjs: "node",
    cjs: "node",

    ts: "typescript",
    mts: "typescript",
    cts: "typescript",

    php: "php",

    rb: "ruby",

    pl: "perl",
    pm: "perl",

    lua: "lua",

    sh: "shell",
    bash: "bash",
    zsh: "zsh",

    go: "go",

    rs: "rust",

    java: "java",

    kt: "kotlin",
    kts: "kotlin-script",

    c: "c",

    cpp: "cpp",
    cxx: "cpp",
    cc: "cpp",
    cplusplus: "cpp",

    swift: "swift",
    dart: "dart",

    r: "r",
    R: "r",

    hs: "haskell",
    lhs: "haskell",

    scala: "scala",
    sc: "scala",

    zig: "zig",
    nim: "nim",

    jl: "julia",

    exs: "elixir",
    ex: "elixir",

    clj: "clojure",
    cljs: "clojure",
    cljc: "clojure",

    ml: "ocaml",
    mli: "ocaml",

    groovy: "groovy",
    gvy: "groovy",

    sql: "sql",

    erl: "erlang",
    escript: "erlang",

    pro: "prolog",
    prolog: "prolog",

    rkt: "racket",

    scm: "scheme",

    lisp: "commonlisp",
    lsp: "commonlisp",
    cl: "commonlisp",

    tcl: "tcl"
  };

  const LANGUAGE_LABEL = {
    python: "Python",
    node: "Node.js",
    typescript: "TypeScript",
    php: "PHP",
    ruby: "Ruby",
    perl: "Perl",
    lua: "Lua",
    shell: "Shell",
    bash: "Bash",
    zsh: "Zsh",
    go: "Go",
    rust: "Rust",
    java: "Java",
    kotlin: "Kotlin",
    "kotlin-script": "Kotlin Script",
    c: "C",
    cpp: "C++",
    swift: "Swift",
    dart: "Dart",
    r: "R",
    haskell: "Haskell",
    scala: "Scala",
    zig: "Zig",
    nim: "Nim",
    julia: "Julia",
    elixir: "Elixir",
    clojure: "Clojure",
    ocaml: "OCaml",
    groovy: "Groovy",
    sql: "SQL (SQLite)",
    erlang: "Erlang",
    prolog: "Prolog",
    racket: "Racket",
    scheme: "Scheme",
    commonlisp: "Common Lisp",
    tcl: "Tcl"
  };

  const config = {
    pythonCommand: "python3",
    nodeCommand: "node",
    typescriptCommand: "npx tsx",
    phpCommand: "php",
    rubyCommand: "ruby",
    perlCommand: "perl",
    luaCommand: "lua",
    shellCommand: "sh",
    bashCommand: "bash",
    zshCommand: "zsh",
    goCommand: "go",
    rustCompiler: "rustc",
    cargoCommand: "cargo",
    javaCompiler: "javac",
    javaRuntime: "java",
    kotlinCompiler: "kotlinc",
    cCompiler: "cc",
    cppCompiler: "c++",
    swiftCommand: "swift",
    dartCommand: "dart",
    rCommand: "Rscript",
    haskellCommand: "runhaskell",
    scalaCommand: "scala",
    zigCommand: "zig",
    nimCommand: "nim",
    juliaCommand: "julia",
    elixirCommand: "elixir",
    clojureCommand: "clojure",
    ocamlCommand: "ocaml",
    groovyCommand: "groovy",
    sqlCommand: "sqlite3",
    sqlDatabase: ":memory:",
    erlangCommand: "escript",
    prologCommand: "swipl",
    racketCommand: "racket",
    schemeCommand: "guile",
    lispCommand: "sbcl --script",
    tclCommand: "tclsh",
    cStandard: "c17",
    cppStandard: "c++17",

    autoSave: true,
    rustUseCargo: true,
    showFloatingButton: true,
    showSideButton: true,
    showDebugPath: true,
    forceRunRefresh: false
  };

  let commandsApi = null;
  let sidebarApi = null;
  let sideButton = null;
  let pluginPage = null;
  let lastTerminalId = null;
  let floatingButton = null;
  let editorListeners = [];
  let runHandlers = [];
  let patchedFiles = [];
  const hookedFiles = new WeakSet();

  function log(...args) {
    console.log("[Runner Kode]", ...args);
  }

  function requireSafe(name) {
    try {
      if (window.acode && acode.require) return acode.require(name);
    } catch (err) {
      log("require failed:", name, err);
    }
    return null;
  }

  function toast(message) {
    try {
      if (window.toast) return window.toast(message);
      if (window.acode && acode.toast) return acode.toast(message);
    } catch (_) {}
    log(message);
  }

  function alertBox(title, message) {
    try {
      if (window.acode && acode.alert) return acode.alert(title, message);
    } catch (_) {}
    toast(`${title}: ${message}`);
  }

  function getActiveFile() {
    try {
      return window.editorManager && editorManager.activeFile ? editorManager.activeFile : null;
    } catch (_) {
      return null;
    }
  }

  function getEditorText() {
    try {
      if (window.editorManager && editorManager.editor && editorManager.editor.state) {
        return editorManager.editor.state.doc.toString();
      }
    } catch (_) {}

    try {
      if (window.editorManager && editorManager.editor && editorManager.editor.getValue) {
        return editorManager.editor.getValue();
      }
    } catch (_) {}

    return "";
  }

  function basename(value) {
    let clean = String(value || "").split("?")[0].split("#")[0].replace(/\/+$/, "");

    try {
      clean = decodeURIComponent(clean);
    } catch (_) {}

    clean = clean.replace(/\\/g, "/").replace(/\/+$/, "");
    const slash = clean.lastIndexOf("/");
    return slash >= 0 ? clean.slice(slash + 1) : clean;
  }

  function dirname(path) {
    const value = String(path || "").replace(/\/+$/, "");
    const i = value.lastIndexOf("/");
    if (i <= 0) return ".";
    return value.slice(0, i);
  }

  function joinPath(dir, file) {
    const left = String(dir || "").replace(/\/+$/, "");
    const right = String(file || "").replace(/^\/+/, "");
    if (!left) return right;
    if (!right) return left;
    return `${left}/${right}`;
  }

  function getExt(value) {
    const name = basename(value);
    const dot = name.lastIndexOf(".");
    if (dot < 0) return "";
    return name.slice(dot + 1).toLowerCase();
  }

  function readEditorModeName() {
    const values = [];

    try {
      if (window.editorManager && editorManager.editor) {
        const editor = editorManager.editor;

        if (editor.session && editor.session.getMode) {
          const mode = editor.session.getMode();
          if (mode) {
            values.push(mode.$id);
            values.push(mode.name);
          }
        }

        if (editor.state && editor.state.facet) {
          try {
            values.push(String(editor.state.facet()));
          } catch (_) {}
        }

        if (editor.getMode) {
          const mode = editor.getMode();
          values.push(mode && mode.name);
          values.push(mode && mode.$id);
        }
      }
    } catch (_) {}

    return values.filter(Boolean).join(" ").toLowerCase();
  }

  function collectFileIdentityValues(file) {
    const values = collectFileCandidates(file);

    try {
      if (file) {
        values.push(file.filename);
        values.push(file.name);
        values.push(file.title);
        values.push(file.shortName);
        values.push(file.id);
        values.push(file.type);
        values.push(file.mode);
        values.push(file.syntax);
        values.push(file.lang);
        values.push(file.language);
      }
    } catch (_) {}

    try {
      if (file && file.tab) {
        values.push(file.tab.textContent);
        values.push(file.tab.title);
        values.push(file.tab.dataset && file.tab.dataset.name);
        values.push(file.tab.dataset && file.tab.dataset.path);
      }
    } catch (_) {}

    try {
      if (window.editorManager && editorManager.activeFile === file) {
        values.push(readEditorModeName());
      }
    } catch (_) {}

    return values
      .filter((value) => value !== undefined && value !== null)
      .map((value) => String(value));
  }

  function detectKindFromIdentity(file) {
    const values = collectFileIdentityValues(file);

    for (const value of values) {
      const ext = getExt(value);
      if (LANGUAGE_BY_EXT[ext]) return LANGUAGE_BY_EXT[ext];
    }

    const joined = values.join(" ").toLowerCase();

    if (/\bpython\b|ace\/mode\/python|lang-python|language-python/.test(joined)) return "python";
    if (/\btypescript\b|ace\/mode\/typescript|lang-ts|language-typescript/.test(joined)) return "typescript";
    if (/\bjavascript\b|\bnode\b|ace\/mode\/javascript|lang-js|language-javascript/.test(joined)) return "node";
    if (/\bphp\b|ace\/mode\/php|lang-php|language-php/.test(joined)) return "php";
    if (/\bruby\b|ace\/mode\/ruby|lang-ruby|language-ruby/.test(joined)) return "ruby";
    if (/\bperl\b|ace\/mode\/perl|lang-perl|language-perl/.test(joined)) return "perl";
    if (/\blua\b|ace\/mode\/lua|lang-lua|language-lua/.test(joined)) return "lua";
    if (/\bbash\b|ace\/mode\/sh|lang-bash|language-bash/.test(joined)) return "bash";
    if (/\bzsh\b|lang-zsh|language-zsh/.test(joined)) return "zsh";
    if (/\bshell\b|lang-shell|language-shell/.test(joined)) return "shell";
    if (/\bgo\b|golang|ace\/mode\/golang|lang-go|language-go/.test(joined)) return "go";
    if (/\brust\b|ace\/mode\/rust|lang-rust|language-rust/.test(joined)) return "rust";
    if (/\bjava\b|ace\/mode\/java|lang-java|language-java/.test(joined)) return "java";
    if (/\bkotlin\b|ace\/mode\/kotlin|lang-kotlin|language-kotlin/.test(joined)) return "kotlin";
    if (/\bc\+\+\b|\bcpp\b|ace\/mode\/c_cpp|lang-cpp|language-cpp/.test(joined)) return "cpp";
    if (/\bswift\b|lang-swift|language-swift/.test(joined)) return "swift";
    if (/\bdart\b|lang-dart|language-dart/.test(joined)) return "dart";
    if (/\bhaskell\b|lang-haskell|language-haskell/.test(joined)) return "haskell";
    if (/\bscala\b|lang-scala|language-scala/.test(joined)) return "scala";
    if (/\bzig\b|lang-zig|language-zig/.test(joined)) return "zig";
    if (/\bnim\b|lang-nim|language-nim/.test(joined)) return "nim";
    if (/\bjulia\b|lang-julia|language-julia/.test(joined)) return "julia";
    if (/\belixir\b|lang-elixir|language-elixir/.test(joined)) return "elixir";
    if (/\bclojure\b|lang-clojure|language-clojure/.test(joined)) return "clojure";
    if (/\bocaml\b|lang-ocaml|language-ocaml/.test(joined)) return "ocaml";
    if (/\bgroovy\b|lang-groovy|language-groovy/.test(joined)) return "groovy";
    if (/\bsql\b|ace\/mode\/(sql|mysql|pgsql|sqlserver)|lang-sql|language-sql/.test(joined)) return "sql";
    if (/\berlang\b|ace\/mode\/erlang|lang-erlang|language-erlang/.test(joined)) return "erlang";
    if (/\bprolog\b|lang-prolog|language-prolog/.test(joined)) return "prolog";
    if (/\bracket\b|lang-racket|language-racket/.test(joined)) return "racket";
    if (/\bscheme\b|ace\/mode\/scheme|lang-scheme|language-scheme/.test(joined)) return "scheme";
    if (/\blisp\b|ace\/mode\/lisp|lang-lisp|language-lisp/.test(joined)) return "commonlisp";
    if (/\btcl\b|ace\/mode\/tcl|lang-tcl|language-tcl/.test(joined)) return "tcl";
    if (/\bc\b|lang-c|language-c/.test(joined)) return "c";
    if (/\br\b|lang-r|language-r/.test(joined)) return "r";

    return null;
  }

  function getStem(value) {
    const name = basename(value);
    const dot = name.lastIndexOf(".");
    return dot > 0 ? name.slice(0, dot) : name;
  }

  function sanitizeName(value) {
    const clean = String(value || "main")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_.-]/g, "_")
      .replace(/^[-.]+/, "_");
    return clean || "main";
  }

  function defaultExtensionForKind(kind) {
    if (kind === "python") return "py";
    if (kind === "node") return "js";
    if (kind === "typescript") return "ts";
    if (kind === "php") return "php";
    if (kind === "ruby") return "rb";
    if (kind === "perl") return "pl";
    if (kind === "lua") return "lua";
    if (kind === "shell") return "sh";
    if (kind === "bash") return "bash";
    if (kind === "zsh") return "zsh";
    if (kind === "go") return "go";
    if (kind === "rust") return "rs";
    if (kind === "java") return "java";
    if (kind === "kotlin") return "kt";
    if (kind === "kotlin-script") return "kts";
    if (kind === "c") return "c";
    if (kind === "cpp") return "cpp";
    if (kind === "swift") return "swift";
    if (kind === "dart") return "dart";
    if (kind === "r") return "r";
    if (kind === "haskell") return "hs";
    if (kind === "scala") return "scala";
    if (kind === "zig") return "zig";
    if (kind === "nim") return "nim";
    if (kind === "julia") return "jl";
    if (kind === "elixir") return "exs";
    if (kind === "clojure") return "clj";
    if (kind === "ocaml") return "ml";
    if (kind === "groovy") return "groovy";
    if (kind === "sql") return "sql";
    if (kind === "erlang") return "erl";
    if (kind === "prolog") return "pro";
    if (kind === "racket") return "rkt";
    if (kind === "scheme") return "scm";
    if (kind === "commonlisp") return "lisp";
    if (kind === "tcl") return "tcl";
    return "txt";
  }

  function sanitizeSourceFileName(value, kind) {
    let name = basename(value || ("main." + defaultExtensionForKind(kind)));
    name = name
      .replace(/[^a-zA-Z0-9_.-]/g, "_")
      .replace(/^[-.]+/, "_");

    if (!name) name = "main." + defaultExtensionForKind(kind);

    if (!getExt(name)) {
      name += "." + defaultExtensionForKind(kind);
    }

    return name;
  }

  function utf8ToBase64(text) {
    const input = String(text || "");

    try {
      const bytes = new TextEncoder().encode(input);
      let binary = "";
      const chunkSize = 0x8000;

      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, i + chunkSize);
        binary += String.fromCharCode.apply(null, chunk);
      }

      return btoa(binary);
    } catch (_) {
      return btoa(unescape(encodeURIComponent(input)));
    }
  }

  function isSupportedExt(value) {
    return Object.prototype.hasOwnProperty.call(LANGUAGE_BY_EXT, getExt(value));
  }

  function getFileName(file) {
    if (!file) return "untitled";

    const values = collectFileIdentityValues(file);

    for (const value of values) {
      if (!value) continue;
      const name = basename(value);
      if (name && name !== "/" && name !== "." && isSupportedExt(name)) return name;
    }

    for (const value of values) {
      if (!value) continue;
      const name = basename(value);
      if (name && name !== "/" && name !== ".") return name;
    }

    return "untitled";
  }

  function getFileKind(file, forced) {
    if (forced && forced !== "auto") return forced;

    const identityKind = detectKindFromIdentity(file);
    if (identityKind) return identityKind;

    const fileName = getFileName(file);
    const ext = getExt(fileName);

    if (LANGUAGE_BY_EXT[ext]) return LANGUAGE_BY_EXT[ext];

    const terminalPath = buildTerminalFilePath(file);
    const pathExt = getExt(terminalPath);
    return LANGUAGE_BY_EXT[pathExt] || null;
  }

  function isSupportedFile(file) {
    return Boolean(getFileKind(file));
  }

  function shellQuote(value) {
    return "'" + String(value).replace(/'/g, "'\"'\"'") + "'";
  }

  function escapeDoubleQuotePathRest(value) {
    return String(value).replace(/(["\\`$])/g, "\\$1");
  }

  function shellPathQuote(value) {
    const text = String(value || "");

    if (text === "$HOME") return '"${HOME}"';

    if (text.startsWith("$HOME/")) {
      return '"${HOME}/' + escapeDoubleQuotePathRest(text.slice(6)) + '"';
    }

    if (text === "${HOME}") return '"${HOME}"';

    if (text.startsWith("${HOME}/")) {
      return '"${HOME}/' + escapeDoubleQuotePathRest(text.slice(8)) + '"';
    }

    if (text === "~") return '"${HOME}"';

    if (text.startsWith("~/")) {
      return '"${HOME}/' + escapeDoubleQuotePathRest(text.slice(2)) + '"';
    }

    return shellQuote(text);
  }

  function stripFileUri(uri) {
    if (!uri) return "";
    let value = String(uri);
    try {
      value = decodeURI(value);
    } catch (_) {}
    if (value.startsWith("file://")) value = value.replace(/^file:\/\//, "");
    return value;
  }

  function isAbsoluteTerminalPath(path) {
    const text = String(path || "");

    if (text.startsWith("/")) return true;
    if (text.startsWith("$HOME/")) return true;
    if (text === "$HOME") return true;
    if (text.startsWith("${HOME}/")) return true;
    if (text === "${HOME}") return true;
    if (text.startsWith("~/")) return true;
    if (text === "~") return true;

    return false;
  }

  function canUseDirectPath(path) {
    if (!path) return false;

    const text = String(path || "");

    if (/^content:\/\//i.test(text)) return false;
    if (/^capacitor:\/\//i.test(text)) return false;
    if (/^https?:\/\//i.test(text)) return false;
    if (/^primary[:%]/i.test(text)) return false;

    // Relative filenames such as data_analyst_1.py are not safe direct paths.
    // Acode may provide only the tab filename while the real file is inside SAF.
    // Running that relative path makes Termux search in $HOME, which is wrong.
    if (!isAbsoluteTerminalPath(text)) return false;

    return true;
  }

  function convertUriToTerminalPath(uri) {
    if (!uri) return "";

    const acodex = requireSafe("acodex");
    if (acodex && typeof acodex.convertAcodeUriToTermReadable === "function") {
      try {
        const converted = acodex.convertAcodeUriToTermReadable(uri);
        if (converted) return String(converted);
      } catch (err) {
        log("AcodeX path conversion failed:", err);
      }
    }

    return stripFileUri(uri);
  }

  function collectFileCandidates(file) {
    if (!file) return [];

    const values = [
      file.uri,
      file.url,
      file.path,
      file.filepath,
      file.filePath,
      file.location,
      file.realpath,
      file.realPath,
      file.fullPath,
      file.filename,
      file.name
    ];

    const out = [];
    const seen = new Set();

    for (const value of values) {
      if (!value) continue;
      const text = String(value);
      if (seen.has(text)) continue;
      seen.add(text);
      out.push(text);
    }

    return out;
  }

  function buildTerminalFilePath(file) {
    const fileName = getFileName(file);
    const fileBase = basename(fileName);
    const candidates = collectFileCandidates(file);

    for (const raw of candidates) {
      const converted = convertUriToTerminalPath(raw);
      if (!converted || !canUseDirectPath(converted)) continue;

      const path = converted.replace(/\/+$/, "");
      const pathBase = basename(path);

      if (isSupportedExt(path) && pathBase === fileBase) return path;

      if (isSupportedExt(path) && pathBase !== fileBase && path.includes(fileBase)) return path;

      if (!isSupportedExt(path) && fileBase && isSupportedExt(fileBase)) {
        return joinPath(path, fileBase);
      }

      if (path.endsWith("/") && fileBase) return joinPath(path, fileBase);
    }

    return "";
  }

  function makeHeredocTag(text, tagBase) {
    let tag = `RK_${tagBase}_${Date.now().toString(36)}`;
    while (text.includes(`\n${tag}\n`) || text.trim() === tag) {
      tag += "_X";
    }
    return tag;
  }

  function sqlDatabaseValue() {
    const db = String(config.sqlDatabase || "").trim();
    return db && db !== ":memory:" ? db : "";
  }

  function sqlDatabaseLabel() {
    return sqlDatabaseValue() || ":memory:";
  }

  function getCommandForKind(kind) {
    if (kind === "python") return config.pythonCommand || "python3";
    if (kind === "node") return config.nodeCommand || "node";
    if (kind === "typescript") return config.typescriptCommand || "npx tsx";
    if (kind === "php") return config.phpCommand || "php";
    if (kind === "ruby") return config.rubyCommand || "ruby";
    if (kind === "perl") return config.perlCommand || "perl";
    if (kind === "lua") return config.luaCommand || "lua";
    if (kind === "shell") return config.shellCommand || "sh";
    if (kind === "bash") return config.bashCommand || "bash";
    if (kind === "zsh") return config.zshCommand || "zsh";
    if (kind === "go") return `${config.goCommand || "go"} run`;
    if (kind === "rust") {
      return config.rustUseCargo !== false
        ? `${config.rustCompiler || "rustc"} (or ${config.cargoCommand || "cargo"} run if Cargo.toml found)`
        : config.rustCompiler || "rustc";
    }
    if (kind === "java") return `${config.javaCompiler || "javac"} + ${config.javaRuntime || "java"}`;
    if (kind === "kotlin" || kind === "kotlin-script") return config.kotlinCompiler || "kotlinc";
    if (kind === "c") return config.cCompiler || "cc";
    if (kind === "cpp") return config.cppCompiler || "c++";
    if (kind === "swift") return config.swiftCommand || "swift";
    if (kind === "dart") return config.dartCommand || "dart";
    if (kind === "r") return config.rCommand || "Rscript";
    if (kind === "haskell") return config.haskellCommand || "runhaskell";
    if (kind === "scala") return config.scalaCommand || "scala";
    if (kind === "zig") return `${config.zigCommand || "zig"} run`;
    if (kind === "nim") return `${config.nimCommand || "nim"} c -r`;
    if (kind === "julia") return config.juliaCommand || "julia";
    if (kind === "elixir") return config.elixirCommand || "elixir";
    if (kind === "clojure") return config.clojureCommand || "clojure";
    if (kind === "ocaml") return config.ocamlCommand || "ocaml";
    if (kind === "groovy") return config.groovyCommand || "groovy";
    if (kind === "sql") return `${config.sqlCommand || "sqlite3"} ${sqlDatabaseLabel()}`;
    if (kind === "erlang") return config.erlangCommand || "escript";
    if (kind === "prolog") return `${config.prologCommand || "swipl"} -q -t halt`;
    if (kind === "racket") return config.racketCommand || "racket";
    if (kind === "scheme") return config.schemeCommand || "guile";
    if (kind === "commonlisp") return config.lispCommand || "sbcl --script";
    if (kind === "tcl") return config.tclCommand || "tclsh";
    return "";
  }

  function getJavaClassName(filename, text) {
    const stem = getStem(filename);
    const match = String(text || "").match(/^\s*package\s+([a-zA-Z_][\w]*(?:\.[a-zA-Z_][\w]*)*)\s*;/m);
    if (match && match[1]) return `${match[1]}.${stem}`;
    return stem;
  }

  function sourceBootstrapCommand(file, termPath, filename, text, kind) {
    if (canUseDirectPath(termPath)) {
      return {
        path: termPath,
        setup: "",
        workingDir: dirname(termPath),
        sourceMode: "direct"
      };
    }

    const safeFile = sanitizeSourceFileName(filename, kind);
    const encoded = utf8ToBase64(text);

    const setup = [
      'RK_SRC_DIR="${TMPDIR:-/tmp}/runner-kode/source"',
      'mkdir -p "$RK_SRC_DIR"',
      `RK_FILE="$RK_SRC_DIR/${safeFile}"`,
      `printf %s ${shellQuote(encoded)} | base64 -d > "$RK_FILE"`
    ].join(" && ");

    return {
      path: "$RK_FILE",
      setup,
      workingDir: "${TMPDIR:-/tmp}/runner-kode/source",
      sourceMode: "temp-base64"
    };
  }

  // One-line POSIX sh script (wrapped in a subshell so cd/export stay local).
  // 1. Walk up from the file to the nearest Cargo.toml.
  // 2. Only treat the file as part of that package if it lives in src/ or examples/.
  //    Anything else (scratch files, tests/, other folders) falls back to rustc.
  // 3. src/bin/<name> -> --bin, examples/<name> -> --example, other src/ -> default bin.
  // 4. Projects on shared storage cannot execute binaries (noexec), so the
  //    target directory is moved to $TMPDIR, same idea as the rustc path.
  function rustCargoOrRustcLine(pathRef, rustcChain) {
    const cargo = config.cargoCommand || "cargo";

    return [
      "(",
      `RK_FILE=${pathRef};`,
      'RK_PROJ=""; RK_D="$(dirname "$RK_FILE")";',
      'while [ -n "$RK_D" ] && [ "$RK_D" != "/" ] && [ "$RK_D" != "." ]; do',
      'if [ -f "$RK_D/Cargo.toml" ]; then RK_PROJ="$RK_D"; break; fi;',
      'RK_D="$(dirname "$RK_D")";',
      "done;",
      'RK_ARGS="";',
      'if [ -n "$RK_PROJ" ]; then',
      'RK_REL="${RK_FILE#"$RK_PROJ"/}";',
      'case "$RK_REL" in',
      'src/bin/*) RK_N="${RK_REL#src/bin/}"; RK_N="${RK_N%%/*}"; RK_ARGS="--bin ${RK_N%.rs}";;',
      // Package has extra binaries and no default-run: pick the package's own bin.
      `src/*) if [ -d "$RK_PROJ/src/bin" ] && ! grep -q "^default-run" "$RK_PROJ/Cargo.toml"; then RK_PKG="$(grep -m 1 "^name" "$RK_PROJ/Cargo.toml" | cut -d\\" -f2)"; if [ -n "$RK_PKG" ]; then RK_ARGS="--bin $RK_PKG"; fi; fi;;`,
      'examples/*) RK_N="${RK_REL#examples/}"; RK_N="${RK_N%%/*}"; RK_ARGS="--example ${RK_N%.rs}";;',
      '*) RK_PROJ="";;',
      "esac;",
      "fi;",
      'if [ -n "$RK_PROJ" ]; then',
      'cd "$RK_PROJ" || exit 1;',
      'case "$RK_PROJ" in /sdcard/*|/storage/*) export CARGO_TARGET_DIR="${TMPDIR:-/tmp}/runner-kode/cargo/$(printf %s "$RK_PROJ" | cksum | cut -d" " -f1)";; esac;',
      'printf "Cargo project: %s\\n" "$RK_PROJ";',
      `${cargo} run $RK_ARGS;`,
      "else",
      `${rustcChain};`,
      "fi",
      ")"
    ].join(" ");
  }

  function buildLanguageRunLine(kind, sourcePath, filename, text) {
    const safeBase = sanitizeName(filename);
    const pathRef = sourcePath === "$RK_FILE" ? '"$RK_FILE"' : shellPathQuote(sourcePath);

    const simpleRunner = (command) => `${command} ${pathRef}`;

    if (kind === "python") return simpleRunner(config.pythonCommand || "python3");
    if (kind === "node") return simpleRunner(config.nodeCommand || "node");
    if (kind === "typescript") return simpleRunner(config.typescriptCommand || "npx tsx");
    if (kind === "php") return simpleRunner(config.phpCommand || "php");
    if (kind === "ruby") return simpleRunner(config.rubyCommand || "ruby");
    if (kind === "perl") return simpleRunner(config.perlCommand || "perl");
    if (kind === "lua") return simpleRunner(config.luaCommand || "lua");
    if (kind === "shell") return simpleRunner(config.shellCommand || "sh");
    if (kind === "bash") return simpleRunner(config.bashCommand || "bash");
    if (kind === "zsh") return simpleRunner(config.zshCommand || "zsh");
    if (kind === "swift") return simpleRunner(config.swiftCommand || "swift");
    if (kind === "dart") return simpleRunner(config.dartCommand || "dart");
    if (kind === "r") return simpleRunner(config.rCommand || "Rscript");
    if (kind === "haskell") return simpleRunner(config.haskellCommand || "runhaskell");
    if (kind === "scala") return simpleRunner(config.scalaCommand || "scala");
    if (kind === "julia") return simpleRunner(config.juliaCommand || "julia");
    if (kind === "elixir") return simpleRunner(config.elixirCommand || "elixir");
    if (kind === "clojure") return simpleRunner(config.clojureCommand || "clojure");
    if (kind === "ocaml") return simpleRunner(config.ocamlCommand || "ocaml");
    if (kind === "groovy") return simpleRunner(config.groovyCommand || "groovy");
    if (kind === "erlang") return simpleRunner(config.erlangCommand || "escript");
    if (kind === "racket") return simpleRunner(config.racketCommand || "racket");
    if (kind === "scheme") return simpleRunner(config.schemeCommand || "guile");
    if (kind === "commonlisp") return simpleRunner(config.lispCommand || "sbcl --script");
    if (kind === "tcl") return simpleRunner(config.tclCommand || "tclsh");

    if (kind === "prolog") {
      return `${config.prologCommand || "swipl"} -q -t halt ${pathRef}`;
    }

    if (kind === "sql") {
      const db = sqlDatabaseValue();
      const dbArg = db ? shellPathQuote(db) : '":memory:"';
      return `${config.sqlCommand || "sqlite3"} -bail -header -column ${dbArg} < ${pathRef}`;
    }

    if (kind === "go") {
      return [
        `RK_FILE=${pathRef}`,
        `${config.goCommand || "go"} run "$RK_FILE"`
      ].join(" && ");
    }

    if (kind === "zig") {
      return [
        `RK_FILE=${pathRef}`,
        `${config.zigCommand || "zig"} run "$RK_FILE"`
      ].join(" && ");
    }

    if (kind === "nim") {
      return [
        `RK_FILE=${pathRef}`,
        'RK_BUILD_DIR="${TMPDIR:-/tmp}/runner-kode/nim"',
        'mkdir -p "$RK_BUILD_DIR"',
        `RK_OUT="$RK_BUILD_DIR/${safeBase}"`,
        `${config.nimCommand || "nim"} c --verbosity:0 --out:"$RK_OUT" "$RK_FILE"`,
        '"$RK_OUT"'
      ].join(" && ");
    }

    if (kind === "rust") {
      const rustcSteps = [
        'RK_BUILD_DIR="${TMPDIR:-/tmp}/runner-kode/build"',
        'mkdir -p "$RK_BUILD_DIR"',
        `RK_OUT="$RK_BUILD_DIR/${safeBase}"`,
        `${config.rustCompiler || "rustc"} "$RK_FILE" -o "$RK_OUT"`,
        '"$RK_OUT"'
      ];

      // Cargo is only searched for real file paths. A temporary SAF copy
      // ($RK_FILE) has no project around it, so it always uses plain rustc.
      const cargoPossible = config.rustUseCargo !== false && sourcePath !== "$RK_FILE";

      if (!cargoPossible) {
        return [`RK_FILE=${pathRef}`].concat(rustcSteps).join(" && ");
      }

      return rustCargoOrRustcLine(pathRef, rustcSteps.join(" && "));
    }

    if (kind === "java") {
      const mainClass = getJavaClassName(filename, text);
      return [
        `RK_FILE=${pathRef}`,
        'RK_BUILD_DIR="${TMPDIR:-/tmp}/runner-kode/java"',
        'rm -rf "$RK_BUILD_DIR"',
        'mkdir -p "$RK_BUILD_DIR"',
        `${config.javaCompiler || "javac"} -d "$RK_BUILD_DIR" "$RK_FILE"`,
        `${config.javaRuntime || "java"} -cp "$RK_BUILD_DIR" ${shellQuote(mainClass)}`
      ].join(" && ");
    }

    if (kind === "kotlin-script") {
      return [
        `RK_FILE=${pathRef}`,
        `${config.kotlinCompiler || "kotlinc"} -script "$RK_FILE"`
      ].join(" && ");
    }

    if (kind === "kotlin") {
      return [
        `RK_FILE=${pathRef}`,
        'RK_BUILD_DIR="${TMPDIR:-/tmp}/runner-kode/kotlin"',
        'mkdir -p "$RK_BUILD_DIR"',
        `RK_JAR="$RK_BUILD_DIR/${safeBase}.jar"`,
        `${config.kotlinCompiler || "kotlinc"} "$RK_FILE" -include-runtime -d "$RK_JAR"`,
        `${config.javaRuntime || "java"} -jar "$RK_JAR"`
      ].join(" && ");
    }

    if (kind === "c") {
      return [
        `RK_FILE=${pathRef}`,
        'RK_BUILD_DIR="${TMPDIR:-/tmp}/runner-kode/build"',
        'mkdir -p "$RK_BUILD_DIR"',
        `RK_OUT="$RK_BUILD_DIR/${safeBase}"`,
        `${config.cCompiler || "cc"} -std=${config.cStandard || "c17"} "$RK_FILE" -o "$RK_OUT"`,
        '"$RK_OUT"'
      ].join(" && ");
    }

    if (kind === "cpp") {
      return [
        `RK_FILE=${pathRef}`,
        'RK_BUILD_DIR="${TMPDIR:-/tmp}/runner-kode/build"',
        'mkdir -p "$RK_BUILD_DIR"',
        `RK_OUT="$RK_BUILD_DIR/${safeBase}"`,
        `${config.cppCompiler || "c++"} -std=${config.cppStandard || "c++17"} "$RK_FILE" -o "$RK_OUT"`,
        '"$RK_OUT"'
      ].join(" && ");
    }

    return `echo "Unsupported language: ${kind}"`;
  }

  async function saveActiveFile(file) {
    if (!file || !config.autoSave) return true;

    try {
      if (typeof file.isChanged === "function") {
        const changed = await file.isChanged();
        if (changed && typeof file.save === "function") await file.save();
        return true;
      }

      if ((file.isUnsaved || file.changed) && typeof file.save === "function") {
        await file.save();
      }

      if (typeof file.save === "function") await file.save();

      return true;
    } catch (err) {
      alertBox("Runner Kode", `Cannot save file before running.\n\n${err && err.message ? err.message : err}`);
      return false;
    }
  }

  async function ensureAcodeXVisible() {
    const acodex = requireSafe("acodex");
    if (!acodex) return null;

    try {
      if (typeof acodex.isTerminalOpened === "function" && !acodex.isTerminalOpened()) {
        if (typeof acodex.openTerminal === "function") await acodex.openTerminal(270);
      }

      if (typeof acodex.isMinimized === "function" && acodex.isMinimized()) {
        if (typeof acodex.maximiseTerminal === "function") acodex.maximiseTerminal();
      }

      return acodex;
    } catch (err) {
      log("AcodeX open/maximize failed:", err);
      return null;
    }
  }

  async function runInAcodeX(command) {
    const acodex = await ensureAcodeXVisible();
    if (!acodex) return false;

    try {
      if (typeof acodex.execute === "function") {
        acodex.execute(command, true);
        return true;
      }

      if (typeof acodex.openTerminal === "function") {
        const session = await acodex.openTerminal(270);
        if (session && typeof session.write === "function") {
          session.write(command + "\r", true);
          return true;
        }
      }
    } catch (err) {
      log("AcodeX execution failed:", err);
    }

    return false;
  }

  async function runInNativeTerminal(command) {
    const terminal = requireSafe("terminal");
    if (!terminal) return false;

    try {
      let instance = null;

      if (lastTerminalId && typeof terminal.get === "function") {
        instance = terminal.get(lastTerminalId);
      }

      if (!instance) {
        if (typeof terminal.createServer === "function") {
          instance = await terminal.createServer({ name: "Runner Kode" });
        } else if (typeof terminal.create === "function") {
          instance = await terminal.create({ name: "Runner Kode", serverMode: true });
        }
      }

      if (!instance || !instance.id || typeof terminal.write !== "function") return false;

      lastTerminalId = instance.id;
      terminal.write(instance.id, command + "\r");
      return true;
    } catch (err) {
      log("Native terminal execution failed:", err);
      return false;
    }
  }

  async function runInTerminal(command) {
    const okAcodeX = await runInAcodeX(command);
    if (okAcodeX) return true;

    const okNative = await runInNativeTerminal(command);
    if (okNative) return true;

    alertBox(
      "Runner Kode",
      "No terminal backend is available. Install or start AcodeX, or use an Acode version with the Terminal API."
    );
    return false;
  }

  async function runFile(file, forcedKind) {
    file = file || getActiveFile();

    if (!file) {
      alertBox("Runner Kode", "No active file.");
      return;
    }

    const kind = getFileKind(file, forcedKind);
    if (!kind) {
      alertBox(
        "Runner Kode",
        "Unsupported file. Supported: " + Object.values(LANGUAGE_LABEL).join(", ") + "."
      );
      return;
    }

    const filename = getFileName(file);
    const languageName = LANGUAGE_LABEL[kind] || kind;
    const runnerInfo = getCommandForKind(kind);

    if (config.autoSave) {
      const saved = await saveActiveFile(file);
      if (!saved) return;
    }

    const text = getEditorText();
    const termPath = buildTerminalFilePath(file);
    const src = sourceBootstrapCommand(file, termPath, filename, text, kind);

    const runLine = buildLanguageRunLine(kind, src.path, filename, text);
    const cdCommand = src.sourceMode === "direct"
      ? `cd ${shellPathQuote(src.workingDir)}`
      : 'cd "${TMPDIR:-/tmp}/runner-kode/source"';

    const shownPath = src.sourceMode === "direct" ? termPath : "${TMPDIR:-/tmp}/runner-kode/source/" + basename(filename);

    const debugPath = config.showDebugPath
      ? (src.sourceMode === "direct"
        ? `printf "%s\\n" ${shellQuote("Path: " + shownPath)}`
        : 'printf "Path: %s\\n" "$RK_FILE"')
      : "true";

    const commands = [];

    if (src.setup) commands.push(src.setup);

    commands.push(
      cdCommand,
      "clear",
      `echo "▶ Runner Kode v${VERSION}"`,
      `echo "$ ${languageName}: ${runnerInfo} ${basename(filename)}"`,
      debugPath,
      runLine
    );

    await runInTerminal(commands.join(" && "));
  }

  function openPluginPage() {
    if (!pluginPage) {
      toast("Runner page is not ready yet.");
      return;
    }

    renderPage(pluginPage);
    try {
      pluginPage.show();
    } catch (_) {}
  }

  function renderPage($page) {
    $page.innerHTML = `
      <style>
        .rk-page {
          min-height: 100%;
          padding: 18px;
          box-sizing: border-box;
          font-family: system-ui, sans-serif;
          background: var(--primary-color);
          color: var(--primary-text-color);
        }
        .rk-card {
          border: 1px solid rgba(127,127,127,.28);
          border-radius: 18px;
          padding: 16px;
          margin: 0 0 14px;
          background: rgba(127,127,127,.08);
        }
        .rk-title {
          font-size: 22px;
          font-weight: 900;
          margin: 0 0 6px;
        }
        .rk-sub {
          opacity: .74;
          line-height: 1.45;
          margin: 0;
        }
        .rk-grid {
          display: grid;
          gap: 10px;
          margin-top: 14px;
        }
        .rk-btn {
          width: 100%;
          padding: 13px 14px;
          border-radius: 14px;
          border: 0;
          font-weight: 900;
          font-size: 15px;
          color: #06121f;
          background: linear-gradient(135deg, #74d7ff, #8cffc1);
        }
        .rk-btn.secondary {
          color: var(--primary-text-color);
          background: rgba(127,127,127,.16);
          border: 1px solid rgba(127,127,127,.28);
        }
        .rk-code {
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 12px;
          white-space: pre-wrap;
          background: rgba(0,0,0,.25);
          border-radius: 12px;
          padding: 10px;
          overflow-x: auto;
        }
      </style>

      <div class="rk-page">
        <div class="rk-card">
          <h1 class="rk-title">Runner Kode v${VERSION}</h1>
          <p class="rk-sub">Run many languages through AcodeX/Termux with a floating Run button, safe SAF handling, and expanded interpreter/compiler support.</p>
          <div class="rk-grid">
            <button class="rk-btn" data-rk="run-auto">▶ Run Current File</button>
            <button class="rk-btn secondary" data-rk="run-python">🐍 Force Python</button>
            <button class="rk-btn secondary" data-rk="run-node">🟢 Force Node</button>
          </div>
        </div>

        <div class="rk-card">
          <p class="rk-sub">Supported extensions:</p>
          <div class="rk-code">.py .pyw
.js .mjs .cjs .ts .mts .cts
.php .rb .pl .pm .lua
.sh .bash .zsh
.go .rs .java .kt .kts
.c .cpp .cxx .cc
.swift .dart .r .R
.hs .lhs .scala .sc
.zig .nim .jl .ex .exs
.clj .cljs .cljc .ml .mli
.groovy .gvy .sql
.erl .escript .pro .prolog
.rkt .scm .lisp .lsp .cl .tcl</div>
        </div>

        <div class="rk-card">
          <div class="rk-grid">
            <button class="rk-btn secondary" data-rk="check">⚙ Check Toolchain</button>
            <button class="rk-btn secondary" data-rk="setup">🧾 Print Termux Setup Command</button>
          </div>
        </div>

        <div class="rk-card">
          <p class="rk-sub">Basic Termux setup:</p>
          <div class="rk-code">pkg update -y
pkg install -y python nodejs-lts php rust openjdk-17 clang kotlin ruby perl lua go sqlite</div>
        </div>
      </div>
    `;

    $page.querySelectorAll("[data-rk]").forEach((button) => {
      button.addEventListener("click", async () => {
        const action = button.dataset.rk;

        if (action === "run-auto") return runFile();
        if (action === "run-python") return runFile(null, "python");
        if (action === "run-node") return runFile(null, "node");

        if (action === "check") {
          return runInTerminal([
            "clear",
            'printf "%s\n" "Runner Kode toolchain check"',
            'printf "\n%s\n" "Python:" && (python3 --version 2>&1 || printf "%s\n" "Missing: pkg install python")',
            'printf "\n%s\n" "Node:" && (node --version 2>&1 || printf "%s\n" "Missing: pkg install nodejs-lts")',
            'printf "\n%s\n" "TypeScript:" && ((tsx --version 2>&1 || ts-node --version 2>&1) || printf "%s\n" "Missing: npm install -g tsx")',
            'printf "\n%s\n" "PHP:" && (php --version 2>&1 | head -n 1 || printf "%s\n" "Missing: pkg install php")',
            'printf "\n%s\n" "Ruby:" && (ruby --version 2>&1 || printf "%s\n" "Missing: pkg install ruby")',
            'printf "\n%s\n" "Perl:" && (perl -v 2>&1 | head -n 2 || printf "%s\n" "Missing: pkg install perl")',
            'printf "\n%s\n" "Lua:" && (lua -v 2>&1 || printf "%s\n" "Missing: pkg install lua")',
            'printf "\n%s\n" "Shell:" && (sh --version 2>&1 | head -n 1 || printf "%s\n" "sh is usually provided by Termux")',
            'printf "\n%s\n" "Bash:" && (bash --version 2>&1 | head -n 1 || printf "%s\n" "Missing: pkg install bash")',
            'printf "\n%s\n" "Zsh:" && (zsh --version 2>&1 || printf "%s\n" "Missing: pkg install zsh")',
            'printf "\n%s\n" "Go:" && (go version 2>&1 || printf "%s\n" "Missing: pkg install golang")',
            'printf "\n%s\n" "Rust:" && (rustc --version 2>&1 || printf "%s\n" "Missing: pkg install rust")',
            'printf "\n%s\n" "Cargo:" && (command -v cargo >/dev/null 2>&1 && cargo --version || printf "%s\n" "Missing: pkg install rust (includes cargo)")',
            'printf "\n%s\n" "Java:" && (java -version 2>&1 | head -n 1 || printf "%s\n" "Missing: pkg install openjdk-17")',
            'printf "\n%s\n" "Javac:" && (javac -version 2>&1 || printf "%s\n" "Missing: pkg install openjdk-17")',
            'printf "\n%s\n" "Kotlin:" && (kotlinc -version 2>&1 | head -n 1 || printf "%s\n" "Missing: pkg install kotlin")',
            'printf "\n%s\n" "C compiler:" && (cc --version 2>&1 | head -n 1 || printf "%s\n" "Missing: pkg install clang")',
            'printf "\n%s\n" "C++ compiler:" && (c++ --version 2>&1 | head -n 1 || printf "%s\n" "Missing: pkg install clang")',
            'printf "\n%s\n" "Swift:" && (swift --version 2>&1 | head -n 1 || printf "%s\n" "Missing or unavailable on this Termux setup")',
            'printf "\n%s\n" "Dart:" && (dart --version 2>&1 || printf "%s\n" "Missing: install dart if available")',
            'printf "\n%s\n" "R:" && (Rscript --version 2>&1 || printf "%s\n" "Missing: pkg install r-base if available")',
            'printf "\n%s\n" "Haskell:" && (runhaskell --version 2>&1 || printf "%s\n" "Missing: install ghc if available")',
            'printf "\n%s\n" "Scala:" && (scala -version 2>&1 || printf "%s\n" "Missing: install scala if available")',
            'printf "\n%s\n" "Zig:" && (zig version 2>&1 || printf "%s\n" "Missing: pkg install zig if available")',
            'printf "\n%s\n" "Nim:" && (nim --version 2>&1 | head -n 1 || printf "%s\n" "Missing: pkg install nim if available")',
            'printf "\n%s\n" "Julia:" && (julia --version 2>&1 || printf "%s\n" "Missing: install julia if available")',
            'printf "\n%s\n" "Elixir:" && (elixir --version 2>&1 | head -n 1 || printf "%s\n" "Missing: install elixir if available")',
            'printf "\n%s\n" "Clojure:" && (clojure --version 2>&1 || printf "%s\n" "Missing: install clojure if available")',
            'printf "\n%s\n" "OCaml:" && (ocaml -version 2>&1 || printf "%s\n" "Missing: install ocaml if available")',
            'printf "\n%s\n" "Groovy:" && (groovy --version 2>&1 | head -n 1 || printf "%s\n" "Missing: install groovy if available")',
            'printf "\n%s\n" "SQLite:" && (command -v sqlite3 >/dev/null 2>&1 && sqlite3 --version || printf "%s\n" "Missing: pkg install sqlite")',
            'printf "\n%s\n" "Erlang:" && (command -v escript >/dev/null 2>&1 && printf "%s\n" "escript found" || printf "%s\n" "Missing: pkg install erlang if available")',
            'printf "\n%s\n" "Prolog:" && (command -v swipl >/dev/null 2>&1 && swipl --version || printf "%s\n" "Missing: pkg install swi-prolog if available")',
            'printf "\n%s\n" "Racket:" && (command -v racket >/dev/null 2>&1 && racket --version || printf "%s\n" "Missing: pkg install racket if available")',
            'printf "\n%s\n" "Scheme (Guile):" && (command -v guile >/dev/null 2>&1 && guile --version | head -n 1 || printf "%s\n" "Missing: pkg install guile if available")',
            'printf "\n%s\n" "Common Lisp (SBCL):" && (command -v sbcl >/dev/null 2>&1 && sbcl --version || printf "%s\n" "Missing: pkg install sbcl if available")',
            'printf "\n%s\n" "Tcl:" && (command -v tclsh >/dev/null 2>&1 && printf "%s\n" "tclsh found" || printf "%s\n" "Missing: pkg install tcl")'
          ].join(" && "));
        }

        if (action === "setup") {
          return runInTerminal('printf "%s\n" "pkg update -y && pkg install -y python nodejs-lts php rust openjdk-17 clang kotlin ruby perl lua go sqlite"');
        }
      });
    });
  }

  function addIcon() {
    try {
      const svg = encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <rect x="5" y="5" width="54" height="54" rx="16" fill="#071827"/>
          <path d="M17 20h30" stroke="#62d8ff" stroke-width="5" stroke-linecap="round"/>
          <path d="M17 32h20" stroke="#8cffc1" stroke-width="5" stroke-linecap="round"/>
          <path d="M17 44h30" stroke="#b98cff" stroke-width="5" stroke-linecap="round"/>
          <path d="M43 28l7 4-7 4" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `);
      acode.addIcon("runner-kode-icon", `data:image/svg+xml,${svg}`);
    } catch (err) {
      log("addIcon failed:", err);
    }
  }

  function registerCommands() {
    commandsApi = requireSafe("commands") || {
      addCommand: acode.addCommand && acode.addCommand.bind(acode),
      removeCommand: acode.removeCommand && acode.removeCommand.bind(acode)
    };

    if (!commandsApi || typeof commandsApi.addCommand !== "function") return;

    commandsApi.addCommand({
      name: COMMAND_RUN_AUTO,
      description: "Runner Kode: Run current file",
      bindKey: { win: "Ctrl-Alt-R", linux: "Ctrl-Alt-R", mac: "Command-Alt-R" },
      exec: () => runFile()
    });

    commandsApi.addCommand({
      name: COMMAND_RUN_PYTHON,
      description: "Runner Kode: Force run as Python",
      exec: () => runFile(null, "python")
    });

    commandsApi.addCommand({
      name: COMMAND_RUN_NODE,
      description: "Runner Kode: Force run as Node.js",
      exec: () => runFile(null, "node")
    });

    commandsApi.addCommand({
      name: COMMAND_OPEN_PANEL,
      description: "Runner Kode: Open runner panel",
      exec: openPluginPage
    });
  }

  function unregisterCommands() {
    try {
      if (!commandsApi || typeof commandsApi.removeCommand !== "function") return;
      commandsApi.removeCommand(COMMAND_RUN_AUTO);
      commandsApi.removeCommand(COMMAND_RUN_PYTHON);
      commandsApi.removeCommand(COMMAND_RUN_NODE);
      commandsApi.removeCommand(COMMAND_OPEN_PANEL);
    } catch (_) {}
  }

  function registerSidebar() {
    sidebarApi = requireSafe("sidebarApps");
    if (!sidebarApi || typeof sidebarApi.add !== "function") return;

    try {
      sidebarApi.add(
        "runner-kode-icon",
        SIDEBAR_ID,
        "Runner Kode",
        (container) => renderSidebar(container),
        false,
        (container) => renderSidebar(container)
      );
    } catch (err) {
      log("sidebar registration failed:", err);
    }
  }

  function renderSidebar(container) {
    container.innerHTML = `
      <div style="padding:12px;font-family:system-ui,sans-serif;">
        <h2 style="margin:0 0 8px;font-size:18px;">Runner Kode</h2>
        <p style="margin:0 0 12px;opacity:.72;line-height:1.35;">
          Multi-language code runner for AcodeX.
        </p>
        <button data-run="auto" style="width:100%;padding:11px;margin:5px 0;border-radius:12px;border:0;font-weight:800;">▶ Run Current</button>
        <button data-run="python" style="width:100%;padding:11px;margin:5px 0;border-radius:12px;border:0;">🐍 Python</button>
        <button data-run="node" style="width:100%;padding:11px;margin:5px 0;border-radius:12px;border:0;">🟢 Node</button>
        <button data-run="page" style="width:100%;padding:11px;margin:5px 0;border-radius:12px;border:0;">⚙ Open Panel</button>
      </div>
    `;

    container.onclick = (event) => {
      const target = event.target;
      if (!target || !target.dataset) return;

      if (target.dataset.run === "auto") return runFile();
      if (target.dataset.run === "python") return runFile(null, "python");
      if (target.dataset.run === "node") return runFile(null, "node");
      if (target.dataset.run === "page") return openPluginPage();
    };
  }

  function unregisterSidebar() {
    try {
      if (sidebarApi && typeof sidebarApi.remove === "function") sidebarApi.remove(SIDEBAR_ID);
    } catch (_) {}
  }

  function registerSideButton() {
    if (!config.showSideButton) return;

    try {
      const SideButton = requireSafe("sideButton");
      if (!SideButton) return;

      sideButton = SideButton({
        text: "Run",
        icon: "runner-kode-icon",
        onclick: () => runFile(),
        backgroundColor: "#72d8ff",
        textColor: "#06121f"
      });

      updateVisibleButtons();
    } catch (err) {
      log("SideButton failed:", err);
    }
  }

  function unregisterSideButton() {
    try {
      if (sideButton && typeof sideButton.hide === "function") sideButton.hide();
    } catch (_) {}
    sideButton = null;
  }


  function clampNumber(value, min, max) {
    const n = Number(value);
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function getSavedFloatingPosition() {
    try {
      const raw = localStorage.getItem(FLOATING_POS_KEY);
      if (!raw) return null;

      const pos = JSON.parse(raw);
      if (!pos || typeof pos !== "object") return null;

      return {
        left: Number(pos.left),
        top: Number(pos.top)
      };
    } catch (_) {
      return null;
    }
  }

  function saveFloatingPosition(left, top) {
    try {
      localStorage.setItem(FLOATING_POS_KEY, JSON.stringify({
        left: Math.round(left),
        top: Math.round(top)
      }));
    } catch (_) {}
  }

  function applyFloatingPosition(button, left, top) {
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const width = rect.width || 64;
    const height = rect.height || 34;
    const margin = 8;

    const maxLeft = Math.max(margin, window.innerWidth - width - margin);
    const maxTop = Math.max(margin, window.innerHeight - height - margin);

    const safeLeft = clampNumber(left, margin, maxLeft);
    const safeTop = clampNumber(top, margin, maxTop);

    button.style.left = safeLeft + "px";
    button.style.top = safeTop + "px";
    button.style.right = "auto";
    button.style.bottom = "auto";

    return { left: safeLeft, top: safeTop };
  }

  function resetFloatingPosition(button) {
    const defaultLeft = Math.max(8, window.innerWidth - 76);
    const defaultTop = 108;
    const pos = applyFloatingPosition(button, defaultLeft, defaultTop);
    if (pos) saveFloatingPosition(pos.left, pos.top);
  }

  function makeFloatingButtonDraggable(button) {
    if (!button || button.__rkDraggableReady) return;
    button.__rkDraggableReady = true;

    const HOLD_TO_MOVE_MS = 420;
    const RUN_GUARD_MS = 750;

    let active = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;
    let moveMode = false;
    let holdTimer = null;
    let suppressNextRun = false;
    let lastRunAt = 0;

    const clearHoldTimer = () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
    };

    const setMoveMode = (enabled) => {
      moveMode = enabled;

      if (enabled) {
        button.style.cursor = "grabbing";
        button.style.transform = "scale(1.05)";
        button.style.opacity = "1";
        button.style.boxShadow = "0 8px 24px rgba(0,0,0,.42)";
      } else {
        button.style.cursor = "grab";
        button.style.transform = "scale(1)";
        button.style.opacity = ".96";
        button.style.boxShadow = "0 6px 18px rgba(0,0,0,.34)";
      }
    };

    const getPoint = (event) => {
      if (event.touches && event.touches.length) {
        return {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY
        };
      }

      if (event.changedTouches && event.changedTouches.length) {
        return {
          x: event.changedTouches[0].clientX,
          y: event.changedTouches[0].clientY
        };
      }

      return {
        x: event.clientX,
        y: event.clientY
      };
    };

    const triggerRun = (source) => {
      if (suppressNextRun || moveMode) return;

      const now = Date.now();
      if (now - lastRunAt < RUN_GUARD_MS) return;

      lastRunAt = now;

      try {
        log("floating run triggered by", source);
        toast("Runner Kode: running...");
      } catch (_) {}

      try {
        const result = runFile();
        if (result && typeof result.catch === "function") {
          result.catch((err) => {
            alertBox("Runner Kode", `Run failed.\n\n${err && err.message ? err.message : err}`);
          });
        }
      } catch (err) {
        alertBox("Runner Kode", `Run failed.\n\n${err && err.message ? err.message : err}`);
      }
    };

    const scheduleFallbackRun = (source) => {
      const runMark = lastRunAt;

      setTimeout(() => {
        if (lastRunAt === runMark && !suppressNextRun && !moveMode && !active) {
          triggerRun(source);
        }
      }, 260);
    };

    const beginPress = (event) => {
      if (!button || event.button === 2) return;

      active = true;
      pointerId = event.pointerId || "touch";
      moveMode = false;
      suppressNextRun = false;

      const point = getPoint(event);
      const rect = button.getBoundingClientRect();

      startX = point.x;
      startY = point.y;
      startLeft = rect.left;
      startTop = rect.top;

      button.style.transition = "transform .12s ease, opacity .12s ease, box-shadow .12s ease";

      clearHoldTimer();

      holdTimer = setTimeout(() => {
        if (!active) return;

        setMoveMode(true);
        suppressNextRun = true;

        try {
          if (event.pointerId !== undefined && button.setPointerCapture) {
            button.setPointerCapture(event.pointerId);
          }
        } catch (_) {}

        toast("Hold mode: drag to move Runner Kode.");
      }, HOLD_TO_MOVE_MS);

      // Do not prevent default here. Normal tap must still create click.
    };

    const movePress = (event) => {
      if (!active) return;

      const point = getPoint(event);
      const dx = point.x - startX;
      const dy = point.y - startY;

      if (!moveMode) {
        if (Math.abs(dx) > 18 || Math.abs(dy) > 18) {
          clearHoldTimer();
        }
        return;
      }

      const pos = applyFloatingPosition(button, startLeft + dx, startTop + dy);
      if (pos) saveFloatingPosition(pos.left, pos.top);

      if (event.cancelable) event.preventDefault();
      event.stopPropagation();
    };

    const endPress = (event) => {
      if (!active) return;

      clearHoldTimer();

      try {
        if (event.pointerId !== undefined && button.releasePointerCapture) {
          button.releasePointerCapture(event.pointerId);
        }
      } catch (_) {}

      const wasMoveMode = moveMode;

      active = false;
      pointerId = null;
      setMoveMode(false);

      if (wasMoveMode) {
        suppressNextRun = true;

        setTimeout(() => {
          suppressNextRun = false;
        }, 420);

        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        return;
      }

      scheduleFallbackRun("release-fallback");
    };

    const cancelPress = () => {
      clearHoldTimer();
      active = false;
      pointerId = null;
      setMoveMode(false);
    };

    button.addEventListener("pointerdown", beginPress, { passive: true });
    button.addEventListener("touchstart", beginPress, { passive: true });
    button.addEventListener("mousedown", beginPress, { passive: true });

    // Global listeners are more reliable inside Acode WebView/editor layers than
    // relying only on pointer capture from the button. Yes, mobile WebView is a circus.
    document.addEventListener("pointermove", movePress, { passive: false, capture: true });
    document.addEventListener("touchmove", movePress, { passive: false, capture: true });
    document.addEventListener("mousemove", movePress, { passive: false, capture: true });

    document.addEventListener("pointerup", endPress, { passive: false, capture: true });
    document.addEventListener("touchend", endPress, { passive: false, capture: true });
    document.addEventListener("mouseup", endPress, { passive: false, capture: true });

    document.addEventListener("pointercancel", cancelPress, { passive: true, capture: true });
    document.addEventListener("touchcancel", cancelPress, { passive: true, capture: true });

    // Use capture so Acode editor layers do not steal the tap before the button sees it.
    button.addEventListener("click", (event) => {
      if (suppressNextRun || moveMode || active) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      triggerRun("click");
    }, true);

    button.addEventListener("touchend", () => {
      if (suppressNextRun || moveMode || active) return;
      scheduleFallbackRun("touchend-button-fallback");
    }, { passive: true });

    button.addEventListener("mouseup", () => {
      if (suppressNextRun || moveMode || active) return;
      scheduleFallbackRun("mouseup-button-fallback");
    }, true);

    window.addEventListener("resize", () => {
      const rect = button.getBoundingClientRect();
      const pos = applyFloatingPosition(button, rect.left, rect.top);
      if (pos) saveFloatingPosition(pos.left, pos.top);
    });
  }

  function createFloatingButton() {
    if (!config.showFloatingButton) return;

    const oldButton = document.getElementById(FLOATING_BUTTON_ID);
    if (oldButton && oldButton.parentNode) {
      oldButton.parentNode.removeChild(oldButton);
    }

    floatingButton = document.createElement("button");
    floatingButton.id = FLOATING_BUTTON_ID;
    floatingButton.textContent = "▶ Run";
    floatingButton.setAttribute("aria-label", "Run current code file");
    floatingButton.title = "Runner Kode: tap to run, hold to move";

    floatingButton.style.cssText = [
      "position:fixed",
      "left:auto",
      "right:12px",
      "top:108px",
      "bottom:auto",
      "z-index:2147483647",
      "border:0",
      "border-radius:16px",
      "padding:8px 11px",
      "font-weight:900",
      "font-size:12px",
      "line-height:1",
      "min-height:32px",
      "min-width:60px",
      "background:linear-gradient(135deg,#74d7ff,#8cffc1)",
      "color:#06121f",
      "box-shadow:0 6px 18px rgba(0,0,0,.34)",
      "display:block",
      "opacity:.96",
      "touch-action:manipulation",
      "user-select:none",
      "-webkit-user-select:none",
      "cursor:grab",
      "pointer-events:auto"
    ].join(";");

    document.body.appendChild(floatingButton);

    const saved = getSavedFloatingPosition();
    if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
      applyFloatingPosition(floatingButton, saved.left, saved.top);
    } else {
      resetFloatingPosition(floatingButton);
    }

    makeFloatingButtonDraggable(floatingButton);
    updateVisibleButtons();
  }

  function removeFloatingButton() {
    try {
      const existing = document.getElementById(FLOATING_BUTTON_ID);
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
      }
    } catch (_) {}

    try {
      if (floatingButton && floatingButton.parentNode) {
        floatingButton.parentNode.removeChild(floatingButton);
      }
    } catch (_) {}

    floatingButton = null;
  }

  function updateVisibleButtons() {
    const file = getActiveFile();
    const supported = Boolean(file && isSupportedFile(file));
    const hasEditorFile = Boolean(file);

    try {
      if (sideButton) {
        if (supported && typeof sideButton.show === "function") sideButton.show();
        if (!supported && typeof sideButton.hide === "function") sideButton.hide();
      }
    } catch (_) {}

    try {
      const button = floatingButton || document.getElementById(FLOATING_BUTTON_ID);
      if (button) {
        // Floating button is the reliable UX path. Show it for any active file.
        // If the file is unsupported, runFile() will show a clear message.
        button.style.display = hasEditorFile ? "block" : "none";
      }
    } catch (_) {}
  }

  function forceCanRunRefresh(file) {
    if (!file) return;

    // Safe mode: do not emit editorManager update events here.
    // Older versions tried to force UI refresh too aggressively and could freeze Acode.
    try {
      if (file.tab) {
        file.tab.dataset.runnerKode = isSupportedFile(file) ? "true" : "false";
      }
    } catch (_) {}
  }

  function patchNativeRunButton(file) {
    if (!file || hookedFiles.has(file)) return;
    hookedFiles.add(file);

    const supported = () => {
      try {
        return Boolean(isSupportedFile(file));
      } catch (_) {
        return false;
      }
    };

    try {
      if (typeof file.writeCanRun === "function") {
        file.writeCanRun(() => supported());
        forceCanRunRefresh(file);
      }
    } catch (err) {
      log("writeCanRun failed:", err);
    }

    try {
      if (typeof file.run === "function" && !file.__rkOriginalRun) {
        const originalRun = file.run.bind(file);

        file.__rkOriginalRun = originalRun;
        file.run = function () {
          if (supported()) return runFile(file);
          return originalRun();
        };

        patchedFiles.push(file);
      }
    } catch (err) {
      log("patch run failed:", err);
    }

    try {
      if (typeof file.on === "function") {
        const runHandler = () => {
          if (supported()) runFile(file);
        };

        file.on("run", runHandler);
        runHandlers.push({ file, handler: runHandler, eventName: "run" });
      }
    } catch (err) {
      log("run event hook failed:", err);
    }
  }

  function patchAllOpenFiles() {
    try {
      const candidates = [];

      if (window.editorManager) {
        if (editorManager.activeFile) candidates.push(editorManager.activeFile);
        if (Array.isArray(editorManager.files)) candidates.push(...editorManager.files);
        if (Array.isArray(editorManager.openFiles)) candidates.push(...editorManager.openFiles);
      }

      const seen = new Set();
      candidates.forEach((file) => {
        if (!file || seen.has(file)) return;
        seen.add(file);
        patchNativeRunButton(file);
      });
    } catch (err) {
      log("patch all open files failed:", err);
    }
  }

  function refreshNativeRunSupport() {
    try {
      patchAllOpenFiles();
    } catch (err) {
      log("refresh native run support failed:", err);
    }

    updateVisibleButtons();
  }

  function registerEditorListeners() {
    const handler = () => setTimeout(() => {
      refreshNativeRunSupport();
      updateVisibleButtons();
    }, 120);

    const events = [
      "switch-file",
      "new-file",
      "file-loaded",
      "rename-file",
      "open-file",
      "active-file",
      "load-file",
      "update"
    ];

    if (window.editorManager && typeof editorManager.on === "function") {
      events.forEach((event) => {
        try {
          editorManager.on(event, handler);
          editorListeners.push({ event, handler });
        } catch (_) {}
      });
    }

    setTimeout(() => { refreshNativeRunSupport(); updateVisibleButtons(); }, 200);
    setTimeout(() => { refreshNativeRunSupport(); updateVisibleButtons(); }, 900);
    setTimeout(() => { refreshNativeRunSupport(); updateVisibleButtons(); }, 1800);
  }

  function unregisterEditorListeners() {
    editorListeners.forEach(({ event, handler }) => {
      try {
        if (window.editorManager && typeof editorManager.off === "function") {
          editorManager.off(event, handler);
        }
      } catch (_) {}
    });
    editorListeners = [];

    runHandlers.forEach(({ file, handler, eventName }) => {
      try {
        if (file && typeof file.off === "function") file.off(eventName || "run", handler);
      } catch (_) {}
    });
    runHandlers = [];

    patchedFiles.forEach((file) => {
      try {
        if (file && file.__rkOriginalRun) {
          file.run = file.__rkOriginalRun;
          delete file.__rkOriginalRun;
        }
      } catch (_) {}
    });
    patchedFiles = [];
  }

  const settings = {
    list: [
      {
        key: "showFloatingButton",
        text: "Show floating Run button",
        checkbox: true,
        value: true
      },
      {
        key: "showSideButton",
        text: "Show Acode side Run button",
        checkbox: true,
        value: true
      },
      {
        key: "autoSave",
        text: "Auto save before run",
        checkbox: true,
        value: true
      },
      {
        key: "showDebugPath",
        text: "Show terminal path before run",
        checkbox: true,
        value: true
      },
      {
        key: "forceRunRefresh",
        text: "Force native Run button refresh",
        checkbox: true,
        value: false
      },
      {
        key: "rustUseCargo",
        text: "Rust: use Cargo when Cargo.toml is found",
        checkbox: true,
        value: true
      },
      {
        key: "pythonCommand",
        text: "Python command",
        prompt: "Python command",
        value: "python3"
      },
      {
        key: "nodeCommand",
        text: "Node command",
        prompt: "Node command",
        value: "node"
      },
      {
        key: "phpCommand",
        text: "PHP command",
        prompt: "PHP command",
        value: "php"
      },
      {
        key: "rustCompiler",
        text: "Rust compiler",
        prompt: "Rust compiler",
        value: "rustc"
      },
      {
        key: "javaCompiler",
        text: "Java compiler",
        prompt: "Java compiler",
        value: "javac"
      },
      {
        key: "javaRuntime",
        text: "Java runtime",
        prompt: "Java runtime",
        value: "java"
      },
      {
        key: "kotlinCompiler",
        text: "Kotlin compiler",
        prompt: "Kotlin compiler",
        value: "kotlinc"
      },
      {
        key: "cCompiler",
        text: "C compiler",
        prompt: "C compiler",
        value: "cc"
      },
      {
        key: "cppCompiler",
        text: "C++ compiler",
        prompt: "C++ compiler",
        value: "c++"
      },
      {
        key: "typescriptCommand",
        text: "TypeScript command",
        prompt: "TypeScript command",
        value: "npx tsx"
      },
      {
        key: "rubyCommand",
        text: "Ruby command",
        prompt: "Ruby command",
        value: "ruby"
      },
      {
        key: "perlCommand",
        text: "Perl command",
        prompt: "Perl command",
        value: "perl"
      },
      {
        key: "luaCommand",
        text: "Lua command",
        prompt: "Lua command",
        value: "lua"
      },
      {
        key: "shellCommand",
        text: "Shell command",
        prompt: "Shell command",
        value: "sh"
      },
      {
        key: "bashCommand",
        text: "Bash command",
        prompt: "Bash command",
        value: "bash"
      },
      {
        key: "zshCommand",
        text: "Zsh command",
        prompt: "Zsh command",
        value: "zsh"
      },
      {
        key: "goCommand",
        text: "Go command",
        prompt: "Go command",
        value: "go"
      },
      {
        key: "swiftCommand",
        text: "Swift command",
        prompt: "Swift command",
        value: "swift"
      },
      {
        key: "dartCommand",
        text: "Dart command",
        prompt: "Dart command",
        value: "dart"
      },
      {
        key: "rCommand",
        text: "R command",
        prompt: "R command",
        value: "Rscript"
      },
      {
        key: "haskellCommand",
        text: "Haskell command",
        prompt: "Haskell command",
        value: "runhaskell"
      },
      {
        key: "scalaCommand",
        text: "Scala command",
        prompt: "Scala command",
        value: "scala"
      },
      {
        key: "zigCommand",
        text: "Zig command",
        prompt: "Zig command",
        value: "zig"
      },
      {
        key: "nimCommand",
        text: "Nim command",
        prompt: "Nim command",
        value: "nim"
      },
      {
        key: "juliaCommand",
        text: "Julia command",
        prompt: "Julia command",
        value: "julia"
      },
      {
        key: "elixirCommand",
        text: "Elixir command",
        prompt: "Elixir command",
        value: "elixir"
      },
      {
        key: "clojureCommand",
        text: "Clojure command",
        prompt: "Clojure command",
        value: "clojure"
      },
      {
        key: "ocamlCommand",
        text: "OCaml command",
        prompt: "OCaml command",
        value: "ocaml"
      },
      {
        key: "groovyCommand",
        text: "Groovy command",
        prompt: "Groovy command",
        value: "groovy"
      },
      {
        key: "cargoCommand",
        text: "Cargo command",
        prompt: "Cargo command",
        value: "cargo"
      },
      {
        key: "sqlCommand",
        text: "SQL command (SQLite)",
        prompt: "SQL command",
        value: "sqlite3"
      },
      {
        key: "sqlDatabase",
        text: "SQL database (:memory: or file path)",
        prompt: "SQL database",
        value: ":memory:"
      },
      {
        key: "erlangCommand",
        text: "Erlang command",
        prompt: "Erlang command",
        value: "escript"
      },
      {
        key: "prologCommand",
        text: "Prolog command",
        prompt: "Prolog command",
        value: "swipl"
      },
      {
        key: "racketCommand",
        text: "Racket command",
        prompt: "Racket command",
        value: "racket"
      },
      {
        key: "schemeCommand",
        text: "Scheme command",
        prompt: "Scheme command",
        value: "guile"
      },
      {
        key: "lispCommand",
        text: "Common Lisp command",
        prompt: "Common Lisp command",
        value: "sbcl --script"
      },
      {
        key: "tclCommand",
        text: "Tcl command",
        prompt: "Tcl command",
        value: "tclsh"
      },
      {
        key: "cStandard",
        text: "C standard",
        prompt: "C standard",
        value: "c17"
      },
      {
        key: "cppStandard",
        text: "C++ standard",
        prompt: "C++ standard",
        value: "c++17"
      }
    ],
    cb(key, value) {
      config[key] = value;

      if (key === "showFloatingButton") {
        if (value) createFloatingButton();
        else removeFloatingButton();
      }

      if (key === "showSideButton") {
        unregisterSideButton();
        if (value) registerSideButton();
      }

      updateVisibleButtons();
    }
  };

  if (window.acode) {
    acode.setPluginInit(PLUGIN_ID, function (baseUrl, $page, cache) {
      pluginPage = $page;

      if (cache) {
        Object.keys(config).forEach((key) => {
          if (Object.prototype.hasOwnProperty.call(cache, key)) config[key] = cache[key];
        });
      }

      // v0.4.0 migration: older versions may have cached showFloatingButton=false.
      // Force it back on once, because the floating button is now the primary reliable UX path.
      if (FORCE_FLOATING_BUTTON_MIGRATION) {
        config.showFloatingButton = true;
      }

      addIcon();
      registerCommands();
      registerSidebar();
      registerSideButton();
      createFloatingButton();
      registerEditorListeners();

      setTimeout(() => {
        if (!document.getElementById(FLOATING_BUTTON_ID) && config.showFloatingButton) {
          createFloatingButton();
        }
        updateVisibleButtons();
      }, 600);
      renderPage(pluginPage);
      toast(`Runner Kode v${VERSION} loaded.`);
    }, settings);

    acode.setPluginUnmount(PLUGIN_ID, function () {
      unregisterEditorListeners();
      unregisterCommands();
      unregisterSidebar();
      unregisterSideButton();
      removeFloatingButton();
      pluginPage = null;
    });
  }
})();
