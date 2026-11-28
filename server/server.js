import express from "express";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const FILE = new URL("./data.json", import.meta.url);
const app = express();
app.use(express.json());

// Tasks are saved in a simple JSON file
const load = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf-8")) : []);
const save = (tasks) => fs.writeFileSync(FILE, JSON.stringify(tasks, null, 2));

// Get all tasks
app.get("/api/tasks", (req, res) => res.json(load()));

// Add a task
app.post("/api/tasks", (req, res) => {
  const title = String(req.body?.title ?? "").trim();
  if (!title) return res.status(400).json({ error: "Task name is required." });

  const task = { id: Date.now(), title, sessions: 0, done: false };
  save([...load(), task]);
  res.status(201).json(task);
});

// Update a task's completion state
app.patch("/api/tasks/:id", (req, res) => {
  const tasks = load();
  const task = tasks.find((item) => item.id === Number(req.params.id));
  if (!task) return res.status(404).json({ error: "Task not found." });
  if (typeof req.body?.done !== "boolean") {
    return res.status(400).json({ error: "A completion state is required." });
  }

  task.done = req.body.done;
  save(tasks);
  res.json(task);
});

// A focus session was completed for a task
app.post("/api/tasks/:id/session", (req, res) => {
  const tasks = load();
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) return res.status(404).json({ error: "Task not found." });

  task.sessions += 1;
  save(tasks);
  res.json(task);
});

// Delete a task
app.delete("/api/tasks/:id", (req, res) => {
  save(load().filter((t) => t.id !== Number(req.params.id)));
  res.status(204).end();
});

// Serve the React app after "npm run build"
app.use(express.static(fileURLToPath(new URL("../dist", import.meta.url))));

app.listen(5000, () => console.log("Open http://localhost:5000"));
