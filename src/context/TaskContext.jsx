import { createContext, useCallback, useEffect, useState } from "react";

export const TaskContext = createContext();

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const body = await response.json();
      if (body.error) message = body.error;
    } catch {
      // Keep the HTTP status message when the server has no JSON error body.
    }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request("/api/tasks")
      .then((items) => setTasks(items.map((task) => ({ ...task, done: task.done === true }))))
      .catch(() => setError("Cannot reach the server. Is it running?"))
      .finally(() => setLoading(false));
  }, []);

  const addTask = useCallback(async (title) => {
    try {
      setError("");
      const task = await request("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
      });
      setTasks((current) => [...current, { ...task, done: task.done === true }]);
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }, []);

  const completeSession = useCallback(async (id) => {
    try {
      setError("");
      const updated = await request(`/api/tasks/${id}/session`, { method: "POST" });
      setTasks((current) => current.map((task) => task.id === id ? { ...updated, done: updated.done === true } : task));
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }, []);

  const updateTask = useCallback(async (id, changes) => {
    try {
      setError("");
      const updated = await request(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes)
      });
      setTasks((current) => current.map((task) => task.id === id ? { ...updated, done: updated.done === true } : task));
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }, []);

  const deleteTask = useCallback(async (id) => {
    try {
      setError("");
      await request(`/api/tasks/${id}`, { method: "DELETE" });
      setTasks((current) => current.filter((task) => task.id !== id));
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }, []);

  return (
    <TaskContext.Provider value={{ tasks, error, loading, addTask, completeSession, updateTask, deleteTask }}>
      {children}
    </TaskContext.Provider>
  );
}
