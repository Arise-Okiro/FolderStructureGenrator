// client/src/App.js
import React, { useState } from "react";
import TreeNode from "./TreeNode";

const API_BASE = "http://localhost:5000";

function App() {
  const [tree, setTree] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFolderChange = async (event) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) {
      setError("No folder selected.");
      setTree(null);
      return;
    }

    setError("");
    setLoading(true);
    setTree(null);

    try {
      const files = Array.from(fileList);

      // Collect relative paths like "src/index.js"
      const paths = files.map((file) => file.webkitRelativePath || file.name);

      const res = await fetch(`${API_BASE}/api/tree-from-upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ files: paths }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to build tree");
      }

      const data = await res.json();
      setTree(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#020617",
        color: "#e5e7eb",
        padding: "20px",
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <h1 style={{ marginBottom: 8 }}>Folder Tree Visualizer</h1>
      <p style={{ marginBottom: 16, color: "#9ca3af", fontSize: 14 }}>
        Choose a folder from your system. The backend will build a tree from the
        file list and send it back for visualization.
      </p>

      <label
        style={{
          display: "inline-block",
          padding: "8px 14px",
          borderRadius: 6,
          border: "1px dashed #4b5563",
          cursor: "pointer",
          marginBottom: 12,
          fontSize: 14,
        }}
      >
        📁 Select Folder
        <input
          type="file"
          style={{ display: "none" }}
          // The magic: allow picking a whole directory
          webkitdirectory="true"
          directory="true"
          multiple
          onChange={handleFolderChange}
        />
      </label>

      {loading && <div style={{ marginBottom: 8 }}>Loading tree…</div>}

      {error && (
        <div
          style={{
            background: "#7f1d1d",
            color: "#fecaca",
            padding: "8px 12px",
            borderRadius: 6,
            fontSize: 13,
            marginBottom: 12,
          }}
        >
          ⚠ {error}
        </div>
      )}

      <div
        style={{
          marginTop: 8,
          background: "#020617",
          borderRadius: 8,
          border: "1px solid #1f2937",
          padding: 10,
          maxHeight: "70vh",
          overflow: "auto",
        }}
      >
        {tree ? (
          <TreeNode node={tree}/>
        ) : (
          <p style={{ color: "#9ca3af", fontSize: 14 }}>
            No tree loaded yet. Click <strong>Select Folder</strong> and choose
            a folder.
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
