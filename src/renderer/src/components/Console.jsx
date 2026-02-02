import React, { useEffect, useRef } from "react";
import { Trash2, Terminal, X } from "lucide-react";

const Console = ({ logs, clearLogs, isMinimized = false, onClose }) => {
  const contentRef = useRef(null);

  // Scroll automatico all'ultimo log
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [logs]);

  const getLogClass = (level) => {
    switch (level) {
      case "error":
        return "console-log-error";
      case "warn":
        return "console-log-warn";
      case "info":
        return "console-log-info";
      default:
        return "console-log-default";
    }
  };

  return (
    <div
      className={`console-container ${isMinimized ? "console-minimized" : ""}`}
    >
      <div className="editor-toolbar">
        <span className="editor-label">
          <Terminal size={14} style={{ marginRight: "6px" }} />
          Console
        </span>
        <div className="toolbar-actions">
          <button onClick={clearLogs} title="Pulisci Console">
            <Trash2 size={14} />
          </button>
          {isMinimized && onClose && (
            <button onClick={onClose} title="Chiudi Console">
              <X size={14} />
            </button>
          )}
        </div>
      </div>
      <div className="console-content" ref={contentRef}>
        {logs.length === 0 ? (
          <div className="console-empty">
            <span style={{ opacity: 0.5 }}>
              La console è vuota. Esegui il codice per vedere i log.
            </span>
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className={`console-log ${getLogClass(log.level)}`}
            >
              <span className="console-timestamp">[{log.timestamp}]</span>
              <span className="console-level">{log.level.toUpperCase()}</span>
              <span className="console-message">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Console;
