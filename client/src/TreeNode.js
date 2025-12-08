// client/src/TreeNode.js
import React from "react";

function TreeNode({ node, depth = 0 }) {
  const indentStyle = {
    paddingLeft: `${depth * 16}px`,
    fontFamily:
      "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: "14px",
  };

  const icon = node.isFile ? "📄" : "📁";

  return (
    <div>
      <div style={indentStyle}>
        <span style={{ marginRight: 6 }}>{icon}</span>
        <span title={node.path}>{node.name}</span>
      </div>

      {node.children &&
        node.children.map((child) => (
          <TreeNode key={child.path} node={child} depth={depth + 1} />
        ))}
    </div>
  );
}

export default TreeNode;
