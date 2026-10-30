import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

export default function Layout({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(
    () => window.localStorage.getItem("phone-sniffer-theme") === "dark",
  );

  useEffect(() => {
    document.body.classList.toggle("dark-mode", isDarkMode);
    window.localStorage.setItem("phone-sniffer-theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <NavLink className="site-title" to="/">
            Phone Sniffer
          </NavLink>
          <nav aria-label="Main navigation">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/compare">Compare Phones</NavLink>
            <NavLink to="/favourites">Favourites</NavLink>
            <NavLink to="/profile">Profile</NavLink>
            <NavLink to="/login">Log in</NavLink>
          </nav>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setIsDarkMode((current) => !current)}
            aria-label={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
            aria-pressed={isDarkMode}
          >
            <span className="theme-toggle__icon" aria-hidden="true">
              {isDarkMode ? "☾" : "☀"}
            </span>
            <span className="theme-toggle__track" aria-hidden="true">
              <span className="theme-toggle__thumb" />
            </span>
          </button>
        </div>
      </header>
      <main className="page-content">{children}</main>
      <footer className="site-footer">
        <p>&copy; 2026 Phone Sniffer</p>
      </footer>
    </>
  );
}
