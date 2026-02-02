import React, { useMemo } from "react";

const Preview = ({ html, css, js }) => {
  const documentContent = useMemo(() => {
    return `
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>${css}</style>
  <script>
    (function() {
      const sendToParent = (level, args) => {
        window.parent.postMessage({
          source: "runtime-preview",
          level: level,
          message: args.map(arg => {
            try {
              return typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg);
            } catch(e) { return String(arg); }
          }).join(" ")
        }, "*");
      };

      const originalConsole = window.console;
      window.console = {
        ...originalConsole,
        log: (...args) => { originalConsole.log(...args); sendToParent("log", args); },
        error: (...args) => { originalConsole.error(...args); sendToParent("error", args); },
        warn: (...args) => { originalConsole.warn(...args); sendToParent("warn", args); },
        info: (...args) => { originalConsole.info(...args); sendToParent("info", args); },
      };

      window.onerror = (msg, url, line) => {
        sendToParent("error", ["Error: " + msg + " (line " + line + ")"]);
      };
    })();
  </script>
</head>
<body>
  ${html}
  <script>
    try {
      ${js}
    } catch (error) {
      console.error('JavaScript Error:', error.message);
    }
  </script>
</body>
</html>`;
  }, [html, css, js]);

  return (
    <div className="preview-container">
      <div className="editor-toolbar">
        <span className="editor-label">Preview</span>
      </div>
      <iframe
        className="preview-iframe"
        srcDoc={documentContent}
        title="preview"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
};

export default Preview;
