import React, { useRef, useEffect, useState } from "react";
import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import { Copy, Check, Search, Undo, Redo, Sparkles } from "lucide-react";

// Configurazione Worker (rimane invariata per il corretto funzionamento dell'editor)
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import jsonWorker from "monaco-editor/esm/vs/language/json/json.worker?worker";
import cssWorker from "monaco-editor/esm/vs/language/css/css.worker?worker";
import htmlWorker from "monaco-editor/esm/vs/language/html/html.worker?worker";
import tsWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";

self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === "json") return new jsonWorker();
    if (label === "css" || label === "scss" || label === "less")
      return new cssWorker();
    if (label === "html" || label === "handlebars" || label === "razor")
      return new htmlWorker();
    if (label === "typescript" || label === "javascript") return new tsWorker();
    return new editorWorker();
  },
};

loader.config({ monaco });

const MonacoEditor = ({ language, value, onChange, label, darkMode }) => {
  const editorRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  // Sincronizza il tema quando cambia darkMode
  useEffect(() => {
    if (monaco.editor) {
      monaco.editor.setTheme(darkMode ? "vs-dark" : "vs-light");
    }
  }, [darkMode]);

  // --- AZIONI TOOLBAR ---
  const handleFormat = () =>
    editorRef.current?.getAction("editor.action.formatDocument").run();
  const handleUndo = () => editorRef.current?.trigger("keyboard", "undo", null);
  const handleRedo = () => editorRef.current?.trigger("keyboard", "redo", null);
  const handleFind = () => editorRef.current?.getAction("actions.find").run();

  // --- LOGICA DI COPIA OTTIMIZZATA ---
  const handleCopy = async () => {
    // Utilizziamo direttamente la variabile 'value' passata come prop
    if (!value) return;

    // Metodo A: Modern Clipboard API (solo HTTPS/Localhost)
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        triggerCopyFeedback();
        return;
      } catch (err) {
        console.error("Clipboard API failed", err);
      }
    }

    // Metodo B: Fallback con Textarea (funziona ovunque)
    try {
      const textArea = document.createElement("textarea");
      textArea.value = value;
      // Rendiamo la textarea invisibile
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      textArea.style.top = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);

      if (successful) triggerCopyFeedback();
    } catch (err) {
      console.error("Fallback copy failed", err);
    }
  };

  const triggerCopyFeedback = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="editor-container">
      <div className="editor-toolbar">
        <span className="editor-label">{label}</span>
        <div className="toolbar-actions">
          <button onClick={handleUndo} title="Annulla">
            <Undo size={14} />
          </button>
          <button onClick={handleRedo} title="Ripeti">
            <Redo size={14} />
          </button>
          <button onClick={handleFind} title="Cerca">
            <Search size={14} />
          </button>
          <button onClick={handleFormat} title="Formatta">
            <Sparkles size={14} />
          </button>
          <button
            onClick={handleCopy}
            title="Copia tutto il codice"
            className={`copy-button ${copied ? "copied" : ""}`}
          >
            {copied ? <Check size={14} color="#4caf50" /> : <Copy size={14} />}
          </button>
        </div>
      </div>
      <Editor
        height="100%"
        width="100%"
        language={language}
        value={value}
        onChange={onChange}
        onMount={handleEditorDidMount}
        theme={darkMode ? "vs-dark" : "vs-light"}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: "on",
          padding: { top: 10 },
          formatOnPaste: true,
          formatOnType: true,
          autoClosingBrackets: "always",
          autoClosingQuotes: "always",
          autoClosingTags: true,
          bracketPairColorization: { enabled: true },
          suggest: { showKeywords: true, showSnippets: true },
        }}
      />
    </div>
  );
};

export default MonacoEditor;
