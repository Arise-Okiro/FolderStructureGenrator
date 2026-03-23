// server/server.js
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

/**
 * Build a tree from an array of relative paths.
 * Example input:
 *   ["src/index.js", "src/components/App.jsx", "public/index.html"]
 */
app.get("/", (req, res) => {
  res.send("Server is working 🚀");
});

function buildTreeFromPaths(paths) {
  const root = {
    name: "root",
    path: "",
    isFile: false,
    children: [],
  };

  const nodeMap = new Map();
  nodeMap.set("", root);

  for (const relPath of paths) {
    if (!relPath || typeof relPath !== "string") continue;

    const parts = relPath.split(/[\\/]/); // split by / or \

    let currentPath = "";
    let parentNode = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!part) continue;
      const isLast = i === parts.length - 1;
      const thisPath = currentPath ? currentPath + "/" + part : part;

      let node = nodeMap.get(thisPath);
      if (!node) {
        node = {
          name: part,
          path: thisPath,
          isFile: isLast,
          children: [],
        };
        parentNode.children.push(node);
        nodeMap.set(thisPath, node);
      }

      parentNode = node;
      currentPath = thisPath;
    }
  }

  // sort folders first, then files, alphabetically
  function sortRecursively(node) {
    if (!node.children || node.children.length === 0) return;
    node.children.sort((a, b) => {
      if (a.isFile !== b.isFile) {
        return a.isFile - b.isFile; // folders (false) before files (true)
      }
      return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    });
    node.children.forEach(sortRecursively);
  }

  sortRecursively(root);
  return root;
}

/**
 * POST /api/tree-from-upload
 * Body: { files: ["src/index.js", "src/components/App.jsx", ...] }
 */
app.post("/api/tree-from-upload", (req, res) => {
  const files = req.body.files;

  if (!Array.isArray(files) || files.length === 0) {
    return res
      .status(400)
      .json({ error: "Request body must have a non-empty 'files' array" });
  }

  try {
    const tree = buildTreeFromPaths(files);
    res.json(tree);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to build tree" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
