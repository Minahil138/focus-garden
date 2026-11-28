import { useContext, useMemo } from "react";
import { TaskContext } from "../context/TaskContext";

function Dashboard({ onNavigate, onFocusTask }) {
  const { tasks, loading } = useContext(TaskContext);
  const stats = useMemo(() => {
    const sessions = tasks.reduce((total, task) => total + task.sessions, 0);
    const completed = tasks.filter((task) => task.done).length;
    return {
      sessions,
      completed,
      growing: tasks.filter((task) => !task.done).length,
      trees: tasks.filter((task) => task.sessions >= 4).length
    };
  }, [tasks]);
  const nextTask = tasks.find((task) => !task.done);
  const dateLabel = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(new Date());

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="eyebrow">{dateLabel}</span>
          <h1>A little focus goes a long way.</h1>
          <p>Make space for what matters. Every session helps your garden grow.</p>
          <button className="button-light" onClick={() => nextTask ? onFocusTask(nextTask.id) : onNavigate("tasks")}>
            <span aria-hidden="true">▶</span> {nextTask ? "Start a focus session" : "Plant your first task"}
          </button>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="sun">☀</span>
          <span className="art-flower flower-one">✿</span>
          <span className="art-flower flower-two">✿</span>
          <span className="art-leaf leaf-one">♣</span>
          <span className="art-leaf leaf-two">♣</span>
          <span className="art-ground" />
        </div>
      </section>

      <section className="stats-grid" aria-label="Your garden at a glance">
        <article className="stat-card stat-sessions">
          <span className="stat-icon">◷</span>
          <div><span className="stat-label">Focus sessions</span><strong>{stats.sessions}</strong><small>little wins so far</small></div>
        </article>
        <article className="stat-card stat-tasks">
          <span className="stat-icon">✓</span>
          <div><span className="stat-label">Tasks completed</span><strong>{stats.completed}</strong><small>things off your mind</small></div>
        </article>
        <article className="stat-card stat-growing">
          <span className="stat-icon">♧</span>
          <div><span className="stat-label">Still growing</span><strong>{stats.growing}</strong><small>ready for your attention</small></div>
        </article>
        <article className="stat-card stat-trees">
          <span className="stat-icon">♧</span>
          <div><span className="stat-label">Full-grown trees</span><strong>{stats.trees}</strong><small>four sessions each</small></div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="content-card priority-card">
          <div className="section-heading">
            <div><span className="eyebrow">YOUR NEXT STEPS</span><h2>Growing right now</h2></div>
            <button className="text-button" onClick={() => onNavigate("tasks")}>All tasks <span aria-hidden="true">→</span></button>
          </div>
          {loading ? <p className="empty-note">Gathering your garden…</p> : tasks.filter((task) => !task.done).slice(0, 3).length > 0 ? (
            <ul className="preview-list">
              {tasks.filter((task) => !task.done).slice(0, 3).map((task) => (
                <li className="preview-task" key={task.id}>
                  <span className="preview-seed" aria-hidden="true">🌱</span>
                  <span className="preview-task-copy"><strong>{task.title}</strong><small>{task.sessions} focus {task.sessions === 1 ? "session" : "sessions"}</small></span>
                  <button className="icon-button" aria-label={`Focus on ${task.title}`} onClick={() => onFocusTask(task.id)}>▶</button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <span aria-hidden="true">🌼</span>
              <p>Your garden is all caught up.</p>
              <button className="text-button" onClick={() => onNavigate("tasks")}>Add a new task →</button>
            </div>
          )}
        </article>

        <article className="content-card ritual-card">
          <span className="ritual-icon" aria-hidden="true">☕</span>
          <span className="eyebrow">A GENTLE REMINDER</span>
          <h2>One thing at a time.</h2>
          <p>You don't have to do it all today. Choose one small thing and give it your full attention.</p>
          <button className="button-outline" onClick={() => onNavigate("garden")}>Visit your garden <span aria-hidden="true">→</span></button>
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
