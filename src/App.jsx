import { useContext, useState } from "react";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Timer from "./components/Timer";
import Tasks from "./components/Tasks";
import Garden from "./components/Garden";
import { TaskContext } from "./context/TaskContext";

function App() {
  const [page, setPage] = useState("home");
  const [selectedId, setSelectedId] = useState("");
  const { error } = useContext(TaskContext);

  const focusTask = (id) => {
    setSelectedId(String(id));
    setPage("timer");
  };

  return (
    <div className="app">
      <Navbar page={page} onChange={setPage} />
      <main className="app-main">
        {error && <p className="error-banner" role="alert">{error}</p>}
        {page === "home" && <Dashboard onNavigate={setPage} onFocusTask={focusTask} />}
        <div hidden={page !== "timer"}>
          <Timer selectedId={selectedId} onSelect={setSelectedId} />
        </div>
        {page === "tasks" && <Tasks onFocusTask={focusTask} />}
        {page === "garden" && <Garden />}
      </main>
      <footer className="app-footer">
        <span>Small steps make a flourishing garden.</span>
        <span>Focus Garden <i>·</i> Grow at your own pace</span>
      </footer>
    </div>
  );
}

export default App;
