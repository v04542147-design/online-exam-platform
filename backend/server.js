const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const bodyParser = require("body-parser");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Paths
const dataPath = path.join(__dirname, "data");
const usersFile = path.join(dataPath, "users.json");
const questionsFile = path.join(dataPath, "questions.json");
const resultsFile = path.join(dataPath, "results.json");

// Helper to read/write JSON
function readJSON(file) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf-8"));
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// --- USER APIs ---
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: "All fields required" });

  const users = readJSON(usersFile);
  if (users.find((u) => u.email === email))
    return res.status(400).json({ message: "Email already exists" });

  users.push({ id: uuidv4(), name, email, password });
  writeJSON(usersFile, users);
  res.json({ message: "Registered successfully" });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const users = readJSON(usersFile);
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  res.json({ message: "Login successful", user });
});

// --- QUESTIONS APIs ---
app.get("/api/questions", (req, res) => {
  res.json(readJSON(questionsFile));
});

app.post("/api/questions", (req, res) => {
  const { question, options, answer } = req.body;
  if (!question || !options || !answer)
    return res.status(400).json({ message: "Missing fields" });
  const questions = readJSON(questionsFile);
  questions.push({ id: uuidv4(), question, options, answer });
  writeJSON(questionsFile, questions);
  res.json({ message: "Question added" });
});

// --- RESULTS APIs ---
app.post("/api/results", (req, res) => {
  const { userId, score } = req.body;
  const results = readJSON(resultsFile);
  results.push({ id: uuidv4(), userId, score, date: new Date().toISOString() });
  writeJSON(resultsFile, results);
  res.json({ message: "Result saved" });
});

app.get("/api/results", (req, res) => {
  res.json(readJSON(resultsFile));
});

// Serve frontend
const frontendPath = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendPath));

// **Only one catch-all route**
app.get("*", (_req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
