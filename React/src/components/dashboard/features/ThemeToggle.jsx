import { useTheme } from "../context/ThemeContext";
import "../dashboard_style/ThemeToggle.css";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
        className={`theme-toggle ${theme}`}
        onClick={toggleTheme}
        aria-label="Toggle dark mode"
        >
        <span className="theme-icon-wrapper">
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </span>
    </button>
  )
}

/* ---------- Icons ---------- */

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="theme-icon">
      <circle cx="12" cy="12" r="5" />
      <g strokeWidth="2">
        <line x1="12" y1="1" x2="12" y2="4" />
        <line x1="12" y1="20" x2="12" y2="23" />
        <line x1="1" y1="12" x2="4" y2="12" />
        <line x1="20" y1="12" x2="23" y2="12" />
        <line x1="4.2" y1="4.2" x2="6.3" y2="6.3" />
        <line x1="17.7" y1="17.7" x2="19.8" y2="19.8" />
        <line x1="4.2" y1="19.8" x2="6.3" y2="17.7" />
        <line x1="17.7" y1="6.3" x2="19.8" y2="4.2" />
      </g>
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="theme-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12.5A8.5 8.5 0 1111.5 3a7 7 0 009.5 9.5z" />
    </svg>
  );
}

