import { useContext, useMemo } from "react";
import { TaskContext } from "../context/TaskContext";

const getPlant = (sessions) => {
  if (sessions === 0) return ["🌰", "Seedling", 0];
  if (sessions === 1) return ["🌱", "Sprout", 25];
  if (sessions === 2) return ["🌿", "Growing", 50];
  if (sessions === 3) return ["🌷", "Blooming", 75];
  return ["🌳", "Full grown", 100];
};

function Garden() {
  const { tasks, loading } = useContext(TaskContext);
  const stats = useMemo(() => ({
    sessions: tasks.reduce((sum, task) => sum + task.sessions, 0),
    trees: tasks.filter((task) => task.sessions >= 4).length,
    blooms: tasks.filter((task) => task.sessions >= 3).length
  }), [tasks]);

  return (
    <div className="page-stack">
      <section className="garden-banner">
        <div><span className="eyebrow">YOUR PROGRESS, IN FULL BLOOM</span><h1>My garden</h1>
          <p>Every focus session helps something beautiful take root.</p></div>
        <span className="garden-banner-art" aria-hidden="true">🌳</span>
      </section>

      <section className="garden-stats">
        <div><span aria-hidden="true">🌱</span><strong>{stats.sessions}</strong><small>sessions planted</small></div>
        <div><span aria-hidden="true">🌷</span><strong>{stats.blooms}</strong><small>tasks in bloom</small></div>
        <div><span aria-hidden="true">🌳</span><strong>{stats.trees}</strong><small>full-grown trees</small></div>
      </section>

      <section className="content-card garden-content">
        <div className="section-heading">
          <div><span className="eyebrow">ONE SESSION AT A TIME</span><h2>Your growing plants</h2></div>
          <span className="garden-count">{tasks.length} {tasks.length === 1 ? "plant" : "plants"}</span>
        </div>
        {loading ? <p className="empty-note">Gathering your garden…</p> : tasks.length === 0 ? (
          <div className="empty-state"><span aria-hidden="true">🌾</span><p>Your garden is waiting for its first seed.</p><small>Add a task and complete a focus session to start growing.</small></div>
        ) : (
          <div className="garden-grid">
            {tasks.map((task) => {
              const [icon, stage, progress] = getPlant(task.sessions);
              return (
                <article className={`plant-card ${task.done ? "plant-complete" : ""}`} key={task.id}>
                  <div className="plant-art"><span>{icon}</span>{task.done && <span className="plant-check" aria-label="Task completed">✓</span>}</div>
                  <div className="plant-title"><strong>{task.title}</strong><small>{task.done ? "Task complete" : stage}</small></div>
                  <div className="plant-progress" aria-label={`${progress}% growth`}><span style={{ width: `${progress}%` }} /></div>
                  <small className="plant-sessions">{task.sessions} / 4 focus sessions</small>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Garden;
