import { useContext, useEffect, useRef, useState } from "react";
import { TaskContext } from "../context/TaskContext";

const format = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

const durations = [["15 min", 900], ["25 min", 1500], ["50 min", 3000], ["Quick test", 10]];

function Timer({ selectedId, onSelect }) {
  const { tasks, completeSession } = useContext(TaskContext);
  const [duration, setDuration] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState("");
  const [taskPickerOpen, setTaskPickerOpen] = useState(false);
  const endTime = useRef(0);
  const taskPickerRef = useRef(null);
  const taskTriggerRef = useRef(null);
  const selected = tasks.find((task) => task.id === Number(selectedId));

  useEffect(() => {
    if (!taskPickerOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!taskPickerRef.current?.contains(event.target)) setTaskPickerOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setTaskPickerOpen(false);
        taskTriggerRef.current?.focus();
        return;
      }

      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const options = taskPickerRef.current?.querySelectorAll('[role="option"]');
      if (!options?.length) return;

      event.preventDefault();
      const currentIndex = Array.from(options).indexOf(document.activeElement);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = currentIndex < 0
        ? (direction > 0 ? 0 : options.length - 1)
        : (currentIndex + direction + options.length) % options.length;
      options[nextIndex].focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [taskPickerOpen]);

  useEffect(() => {
    if (!taskPickerOpen) return;
    const selectedOption = taskPickerRef.current?.querySelector('[role="option"][aria-selected="true"]');
    selectedOption?.focus();
  }, [taskPickerOpen]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const interval = setInterval(() => {
      const left = Math.max(0, Math.round((endTime.current - Date.now()) / 1000));
      setSecondsLeft(left);

      if (left === 0) {
        clearInterval(interval);
        setIsRunning(false);
        completeSession(Number(selectedId)).then((completed) => {
          setMessage(completed ? "Session complete! Your plant grew 🌿" : "Timer finished, but your progress could not be saved.");
          setSecondsLeft(duration);
        });
      }
    }, 250);

    return () => clearInterval(interval);
  }, [isRunning, selectedId, duration, completeSession]);

  useEffect(() => {
    document.title = isRunning ? `${format(secondsLeft)} · Focus Garden` : "Focus Garden";
  }, [secondsLeft, isRunning]);

  useEffect(() => () => { document.title = "Focus Garden"; }, []);

  const toggle = () => {
    if (!isRunning) {
      endTime.current = Date.now() + secondsLeft * 1000;
      setMessage("");
    }
    setIsRunning(!isRunning);
  };

  const reset = (newDuration = duration) => {
    setIsRunning(false);
    setDuration(newDuration);
    setSecondsLeft(newDuration);
    setMessage("");
  };

  const chooseTask = (id) => {
    onSelect(String(id));
    setTaskPickerOpen(false);
    taskTriggerRef.current?.focus();
  };

  const handleTaskPickerKeyDown = (event) => {
    if (event.target !== taskTriggerRef.current) return;
    const opensWithArrow = !taskPickerOpen && (event.key === "ArrowDown" || event.key === "ArrowUp");
    const togglesWithAction = event.key === "Enter" || event.key === " ";
    if (opensWithArrow || togglesWithAction) {
      event.preventDefault();
      setTaskPickerOpen((open) => !open);
    }
  };

  const progress = Math.min(100, Math.max(0, ((duration - secondsLeft) / duration) * 100));

  return (
    <div className="page-stack">
      <section className="page-intro timer-intro">
        <div><span className="eyebrow">YOUR QUIET CORNER</span><h1>Focus time</h1>
          <p>Settle in, take a breath, and give one thing your attention.</p></div>
        <span className="timer-intro-art" aria-hidden="true">☀</span>
      </section>
      <section className="timer-layout">
        <div className="content-card timer-card">
          <label className="field-label" id="focus-task-label">I’m focusing on</label>
          <div className="task-picker" ref={taskPickerRef} onKeyDown={handleTaskPickerKeyDown}>
            <button id="focus-task" ref={taskTriggerRef} type="button" className={`task-picker-trigger ${taskPickerOpen ? "is-open" : ""}`}
              disabled={isRunning} aria-labelledby="focus-task-label focus-task-value"
              aria-haspopup="listbox" aria-expanded={taskPickerOpen} aria-controls="focus-task-options"
              onClick={() => setTaskPickerOpen((open) => !open)}>
              <span className="picker-plant" aria-hidden="true">{selected ? "🌱" : "＋"}</span>
              <span id="focus-task-value" className={selected ? "" : "picker-placeholder"}>{selected ? selected.title : "Choose a growing task"}</span>
              <span className="picker-chevron" aria-hidden="true">⌄</span>
            </button>
            {taskPickerOpen && (
              <div id="focus-task-options" className="task-picker-menu" role="listbox" aria-labelledby="focus-task-label">
                {tasks.length ? tasks.map((task) => (
                  <button key={task.id} type="button" role="option" aria-selected={selected?.id === task.id}
                    className={`task-picker-option ${selected?.id === task.id ? "is-selected" : ""}`}
                    onClick={() => chooseTask(task.id)}>
                    <span className="option-plant" aria-hidden="true">{task.done ? "🌼" : "🌱"}</span>
                    <span className="option-copy"><strong>{task.title}</strong><small>{task.done ? "Completed" : `${task.sessions} focus ${task.sessions === 1 ? "session" : "sessions"}`}</small></span>
                    {selected?.id === task.id && <span className="option-check" aria-hidden="true">✓</span>}
                  </button>
                )) : <p className="picker-empty">No tasks yet. Add one from My tasks.</p>}
              </div>
            )}
          </div>

          <div className="duration-picker" aria-label="Session length">
            {durations.map(([label, value]) => (
              <button key={value} className={duration === value ? "selected" : ""} onClick={() => reset(value)}>{label}</button>
            ))}
          </div>

          <div className={`timer-dial ${isRunning ? "is-running" : ""}`}>
            <span className="dial-caption">{isRunning ? "A moment for you" : "Ready when you are"}</span>
            <span className="time" aria-live="polite">{format(secondsLeft)}</span>
            <span className="dial-plant" aria-hidden="true">🌱</span>
          </div>
          <div className="timer-progress"><span style={{ width: `${progress}%` }} /></div>
          <div className="timer-controls">
            <button className="primary-button start-button" onClick={toggle} disabled={!selected && !isRunning}>
              <span aria-hidden="true">{isRunning ? "Ⅱ" : "▶"}</span> {isRunning ? "Pause session" : "Start focusing"}
            </button>
            <button className="secondary-button" onClick={() => reset()}>Reset</button>
          </div>
          {!selected && <p className="timer-hint">Add a task first, then choose it here to begin.</p>}
          {message && <p className={`timer-message ${message.startsWith("Timer finished") ? "message-error" : ""}`} role="status">{message}</p>}
        </div>
        <aside className="content-card timer-side-card">
          <span className="side-illustration" aria-hidden="true">🌿</span>
          <span className="eyebrow">A THOUGHT TO GROW BY</span>
          <h2>Progress, not perfection.</h2>
          <p>Every focused minute is a little water for the things you care about. Stay curious, and let the rest wait.</p>
          <div className="side-divider" />
          <span className="side-stat"><strong>{tasks.reduce((total, task) => total + task.sessions, 0)}</strong> sessions planted so far</span>
        </aside>
      </section>
    </div>
  );
}

export default Timer;
