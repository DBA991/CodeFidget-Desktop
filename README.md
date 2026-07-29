# CodeFidget (Desktop)

CodeFidget is a small HTML/CSS/JavaScript playground — a local, offline equivalent of a CodePen-style sandbox: write HTML, CSS, and JavaScript in separate Monaco-powered editors, and see the result rendered live, with `console.*` output captured and shown inside the app itself.

This is the **Electron desktop build** of CodeFidget. The app originated as a mobile app (Capacitor, Android/iOS — see **[CodeFidget Mobile](../codefidget-mobile)**), and this desktop version reuses that same UI code entirely unchanged, wrapped in an Electron shell instead of a Capacitor one. Every editor, the preview, and the console behave identically to the mobile app; the single-panel-at-a-time interface (switching views via a dropdown rather than a multi-pane desktop layout) is a direct carryover from its mobile-first origin, not a deliberate desktop design choice.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Editors](#editors)
- [Live Preview](#live-preview)
- [Console](#console)
- [Interface](#interface)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)

---

## Architecture Overview

CodeFidget is a minimal, single-window Electron application wrapping what is otherwise an entirely client-side React app — there's no custom IPC layer, no persistence, and no exposed native API beyond Electron's own default preload bridge. All state (the HTML/CSS/JS source, the console log history, dark mode, which view is active) lives in memory in `App.jsx` for the current session only, and is lost on reload or restart; there is currently no save/load/export feature.

- **Main process** (`src/main/index.js`) — plain Electron boilerplate: window creation and external-link handling (any link clicked in-app opens in the system browser instead of navigating inside the window). `sandbox` is disabled and no custom IPC handlers are registered.
- **Renderer process** (`src/renderer/src/`) — the React 19 app: one editor component per language (`HtmlEditor`, `CssEditor`, `JsEditor`, all thin wrappers around a shared `MonacoEditor`), plus `Preview` (the sandboxed live-rendering `iframe`) and `Console` (captured runtime output).
- **Preload script** (`src/preload/index.js`) — the default `@electron-toolkit` preload, exposing only the standard `electronAPI` utilities; no CodeFidget-specific IPC surface exists.

---

## Editors

`HtmlEditor`, `CssEditor`, and `JsEditor` are each a few lines long, only fixing the `language` and toolbar `label` passed down to a single shared `MonacoEditor` component — so all three inherit the exact same feature set and toolbar:

- **Monaco Editor** (VS Code's own editor component) with per-language workers (JSON, CSS, HTML, and combined JS/TypeScript) loaded via Vite's worker imports, so language features (syntax highlighting, IntelliSense, formatting) run off the main thread.
- **Toolbar actions** — undo, redo, find, format-document, and copy-all-code, each wired directly to Monaco's own editor actions rather than reimplemented.
- **Copy with fallback** — copying uses the modern Clipboard API when running in a secure context, and transparently falls back to a hidden-textarea + `execCommand('copy')` approach otherwise, so copy still works even outside a secure context.
- **Editor conveniences** — auto-closing brackets/quotes/tags, format-on-paste and format-on-type, bracket-pair colorization, and keyword/snippet suggestions, with the minimap disabled to keep the editor compact.
- **Theme sync** — switching the app's dark/light mode immediately re-themes the Monaco instance (`vs-dark` / `vs-light`) to match.

---

## Live Preview

The `Preview` component assembles the current HTML, CSS, and JS into a single self-contained HTML document and renders it inside a **sandboxed `<iframe>`** via `srcDoc`, rebuilt automatically whenever any of the three sources changes.

- **Runtime console capture** — before the user's own script runs, an inline bootstrap script inside the generated document replaces `window.console` with a wrapper that both calls through to the real console *and* forwards every `log`/`warn`/`error`/`info` call to the parent window via `postMessage`, tagged with a `runtime-preview` source so the app can distinguish it from unrelated messages.
- **Runtime error capture** — a `window.onerror` handler inside the preview document catches otherwise-uncaught script errors and reports them the same way, so a broken script surfaces a clear error in the console instead of failing silently.
- **User script isolation** — the user's JavaScript runs inside a `try/catch`, so a thrown error is reported through `console.error` rather than halting execution of anything else on the page.

---

## Console

A dedicated log viewer fed entirely by the `message` events the Preview's `postMessage` bridge sends up:

- Each log entry keeps its level (`log`/`warn`/`error`/`info`), a timestamp, and a message string — non-primitive arguments are JSON-stringified (falling back to `String()` if serialization fails) before being sent across, since only plain data can cross the `postMessage` boundary.
- Auto-scrolls to the latest entry as new logs arrive.
- Can be cleared entirely, or (outside the dedicated Console view) shown as a minimizable overlay panel that floats over whichever editor or preview is currently active, so console output stays visible without leaving the editor.

---

## Interface

CodeFidget deliberately uses a **single-view, one-panel-at-a-time layout** — HTML, CSS, JavaScript, Preview, and Console are switched via a dropdown menu rather than shown side by side, keeping the UI usable on a narrow window rather than assuming a wide desktop split-pane layout.

- **View switcher** — a menu button showing the current view's label, expanding into a dropdown to jump to any of the five views.
- **Floating console toggle** — from any editor or the Preview, a terminal icon toggles a minimized Console overlay without switching away from the current view; the toggle itself is hidden while already on the dedicated Console view.
- **Reset** — a single confirmed action restores the HTML/CSS/JS back to their built-in starter snippet (a simple clickable heading/paragraph/button demo) and clears the console.
- **Dark/light theme toggle**, applied both to the app chrome and to the Monaco editors.

---

## Tech Stack

- **Application shell:** Electron, `electron-vite`, `electron-builder` (Windows/macOS/Linux builds)
- **UI framework:** React 19
- **Code editing:** Monaco Editor (`@monaco-editor/react`, `monaco-editor`), with dedicated JSON/CSS/HTML/TypeScript language workers
- **Icons:** `lucide-react`

## Project Structure

```
CodeFidget/
├── src/
│   ├── main/
│   │   └── index.js              # Window creation, external-link handling
│   ├── preload/
│   │   └── index.js               # Default @electron-toolkit preload (no custom API)
│   └── renderer/src/
│       ├── App.jsx                # View switching, shared HTML/CSS/JS/log state, header
│       ├── main.jsx
│       ├── assets/
│       │   └── index.css
│       └── components/
│           ├── MonacoEditor.jsx    # Shared editor: toolbar, workers, copy/undo/redo/find/format
│           ├── HtmlEditor.jsx      # MonacoEditor, language="html"
│           ├── CssEditor.jsx       # MonacoEditor, language="css"
│           ├── JsEditor.jsx        # MonacoEditor, language="javascript"
│           ├── Preview.jsx         # Sandboxed iframe: assembles & runs HTML+CSS+JS
│           └── Console.jsx         # Renders captured runtime logs, full-view or floating overlay
└── package.json
```
