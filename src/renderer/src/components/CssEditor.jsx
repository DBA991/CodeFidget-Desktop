import React from "react";
import MonacoEditor from "./MonacoEditor";

const CssEditor = ({ css, setCss, darkMode }) => {
  return (
    <MonacoEditor
      language="css"
      value={css}
      onChange={(value) => setCss(value || "")}
      label="CSS Editor"
      darkMode={darkMode}
    />
  );
};

export default CssEditor;
