const pages = [
  ["home", "Overview", "⌂"],
  ["timer", "Focus timer", "◷"],
  ["tasks", "My tasks", "✓"],
  ["garden", "My garden", "♧"]
];

function Navbar({ page, onChange }) {
  return (
    <header className="topbar">
      <button className="brand" onClick={() => onChange("home")} aria-label="Focus Garden overview">
        <span className="brand-mark" aria-hidden="true">✿</span>
        <span>focus<span className="brand-light">garden</span></span>
      </button>
      <nav className="main-nav" aria-label="Main navigation">
        {pages.map(([key, label, icon]) => (
          <button key={key} className={`nav-link ${page === key ? "active" : ""}`}
            onClick={() => onChange(key)} aria-current={page === key ? "page" : undefined}>
            <span className="nav-icon" aria-hidden="true">{icon}</span>{label}
          </button>
        ))}
      </nav>
      <button className="topbar-cta" onClick={() => onChange("timer")}><span aria-hidden="true">▶</span> Focus now</button>
    </header>
  );
}

export default Navbar;
