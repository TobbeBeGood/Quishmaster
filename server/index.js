// index.js
import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

// --- Setup Express app ---
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// --- Setup SQLite database ---
let db;

async function initDb() {
  db = await open({
    filename: "./quiz.db",
    driver: sqlite3.Database
  });

  // Create tables if they don’t exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS rounds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      round_id INTEGER,
      text TEXT,
      media_url TEXT,
      answer TEXT,
      additional_info TEXT,
      FOREIGN KEY (round_id) REFERENCES rounds(id)
    );
  `);

  console.log("✅ Database initialized");
}

// --- API Routes ---

// Test route
app.get("/", (req, res) => {
  res.send("Quiz server is running!");
});

// Get all rounds
app.get("/rounds", async (req, res) => {
  try {
    const rounds = await db.all("SELECT * FROM rounds");
    res.json(rounds);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch rounds." });
  }
});

// Add a new round
app.post("/rounds", async (req, res) => {
  const { title } = req.body;
  try {
    const result = await db.run("INSERT INTO rounds (title) VALUES (?)", title);
    res.status(201).json({ id: result.lastID, title }); // ✅ return title as well
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add round." });
  }
});

// Add a question
app.post("/questions", async (req, res) => {
  const { round_id, text, media_url, answer, additional_info } = req.body;
  const result = await db.run(
    "INSERT INTO questions (round_id, text, media_url, answer, additional_info) VALUES (?, ?, ?, ?, ?)",
    [round_id, text, media_url, answer, additional_info]
  );
  res.json({ id: result.lastID });
});

// Get all questions for a round
app.get("/questions/:round_id", async (req, res) => {
  const { round_id } = req.params;
  const questions = await db.all("SELECT * FROM questions WHERE round_id = ?", [round_id]);
  res.json(questions);
});

// DELETE a round by ID
app.delete("/rounds/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.run("DELETE FROM rounds WHERE id = ?", id);
    await db.run("DELETE FROM questions WHERE round_id = ?", id); // optional: also remove linked questions
    res.status(200).json({ message: `Round ${id} deleted successfully.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete round." });
  }
});

// DELETE a question by ID
app.delete("/questions/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.run("DELETE FROM questions WHERE id = ?", id);
    res.status(200).json({ message: `Question ${id} deleted successfully.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete question." });
  }
});

// Update a question
app.put("/questions/:id", async (req, res) => {
  const { id } = req.params;
  const { text, answer, media_url, additional_info } = req.body;
  try {
    await db.run(
      "UPDATE questions SET text = ?, answer = ?, media_url = ?, additional_info = ? WHERE id = ?",
      [text, answer, media_url, additional_info, id]
    );
    res.json({ message: "Question updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update question." });
  }
});

// --- Start the server ---
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
});
