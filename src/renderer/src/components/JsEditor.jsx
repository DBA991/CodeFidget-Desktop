import React from "react";
import MonacoEditor from "./MonacoEditor";

const JsEditor = ({ js, setJs, darkMode }) => {
  return (
    <MonacoEditor
      language="javascript"
      value={js}
      onChange={(value) => setJs(value || "")}
      label="JavaScript Editor"
      darkMode={darkMode}
    />
  );
};

export default JsEditor;
