import React from "react";
import MonacoEditor from "./MonacoEditor";

const HtmlEditor = ({ html, setHtml, darkMode }) => {
  return (
    <MonacoEditor
      language="html"
      value={html}
      onChange={(value) => setHtml(value || "")}
      label="HTML Editor"
      darkMode={darkMode}
    />
  );
};

export default HtmlEditor;
