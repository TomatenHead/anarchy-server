const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const DATA_FILE = path.join(__dirname, "posts.json");
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname)));
app.use(express.json());

function loadPosts() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
}

function savePosts(posts) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2), "utf8");
}

app.get("/api/posts", (req, res) => {
  const posts = loadPosts().sort((a, b) => b.createdAt - a.createdAt);
  res.json(posts);
});

app.post("/api/posts", (req, res) => {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  if (!text) {
    return res.status(400).json({ error: "Text erforderlich." });
  }

  const posts = loadPosts();
  const post = {
    id: Date.now() + Math.random(),
    text,
    createdAt: Date.now(),
    replies: [],
  };

  posts.unshift(post);
  savePosts(posts);
  res.status(201).json(post);
});

app.post("/api/posts/:id/replies", (req, res) => {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  if (!text) {
    return res.status(400).json({ error: "Antworttext erforderlich." });
  }

  const posts = loadPosts();
  const post = posts.find((item) => String(item.id) === String(req.params.id));
  if (!post) {
    return res.status(404).json({ error: "Beitrag nicht gefunden." });
  }

  const reply = {
    id: Date.now() + Math.random(),
    text,
    createdAt: Date.now(),
  };

  post.replies.unshift(reply);
  savePosts(posts);
  res.status(201).json(reply);
});

app.listen(PORT, () => {
  console.log(`Server läuft auf http://localhost:${PORT}`);
});
