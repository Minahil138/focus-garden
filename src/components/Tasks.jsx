import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { TaskContext } from "../context/TaskContext";

function Tasks({ onFocusTask }) {
  const { tasks, addTask, deleteTask, updateTask, loading } = useContext(TaskContext);
  const [title, setTitle] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesQuery = task.title.toLowerCase().includes(normalizedQuery);
      const matchesFilter = filter === "all" || (filter === "done" ? task.done : !task.done);
      return matchesQuery && matchesFilter;
    });
  }, [tasks, query, filter]);
  const finishedCount = tasks.filter((task) => task.done).length;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    const added = await addTask(title);
    if (added) {
      setTitle("");
      inputRef.current?.focus();
    }
  };

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div><span className="eyebrow">YOUR LITTLE WINS</span><h1>My tasks</h1>
          <p>Keep your list simple. Every finished task is room to grow.</p></div>
        <div className="task-progress"><span className="progress-ring" aria-hidden="true">✓</span>
          <span><strong>{finishedCount} of {tasks.length}</strong><small>tasks complete</small></span></div>
      </section>

      <section className="content-card task-manager">
        <form className="add-task-form" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor="new-task">Add a task</label>
          <span className="add-task-icon" aria-hidden="true">＋</span>
          <input id="new-task" ref={inputRef} value={title} onChange={(event) => setTitle(event.target.value)}
            placeholder="What would you like to work on?" maxLength={60} />
          <button className="primary-button" disabled={!title.trim()}>Add task <span aria-hidden="true">→</span></button>
        </form>

        <div className="task-toolbar">
          <div className="filter-tabs" role="group" aria-label="Filter tasks">
            {[["all", "All"], ["active", "Growing"], ["done", "Completed"]].map(([key, label]) => (
              <button key={key} className={filter === key ? "selected" : ""} onClick={() => setFilter(key)}>{label}</button>
            ))}
          </div>
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <span className="visually-hidden">Search tasks</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a task" />
          </label>
        </div>

        {loading ? <p className="empty-note">Gathering your garden…</p> : visibleTasks.length ? (
          <ul className="task-list">
            {visibleTasks.map((task) => (
              <li className={`task-row ${task.done ? "is-done" : ""}`} key={task.id}>
                <button className={`check-button ${task.done ? "checked" : ""}`} aria-label={task.done ? `Mark ${task.title} as growing` : `Complete ${task.title}`}
                  onClick={() => updateTask(task.id, { done: !task.done })}>{task.done ? "✓" : ""}</button>
                <span className="task-row-copy"><strong>{task.title}</strong><small>{task.done ? "Lovely work — this one is complete" : `${task.sessions} focus ${task.sessions === 1 ? "session" : "sessions"}`}</small></span>
                {!task.done && <button className="task-action" onClick={() => onFocusTask(task.id)}><span aria-hidden="true">▶</span> Focus</button>}
                <button className="delete-button" aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task.id)}>×</button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state task-empty">
            <span aria-hidden="true">{query ? "🔎" : "🌱"}</span>
            <p>{query ? "No tasks match that search." : filter === "done" ? "No completed tasks just yet." : "Nothing growing here yet."}</p>
            {!query && filter !== "done" && <small>Add a task above to plant your first seed.</small>}
          </div>
        )}
      </section>
    </div>
  );
}

export default Tasks;
