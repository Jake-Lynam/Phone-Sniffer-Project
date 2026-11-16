import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

export default function Layout({ children, user }) {
  const [isDarkMode, setIsDarkMode] = useState(
    () => window.localStorage.getItem("phone-sniffer-theme") === "dark",
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    document.body.classList.toggle("dark-mode", isDarkMode);
    window.localStorage.setItem("phone-sniffer-theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  // Close the mobile menu whenever the user navigates to another page.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Let the Escape key close the mobile menu.
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <NavLink className="site-title" to="/">
            Phone Sniffer
          </NavLink>
          <nav id="main-nav" className={isMenuOpen ? "nav--open" : ""} aria-label="Main navigation">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/compare">Compare Phones</NavLink>
            <NavLink to="/favourites">Favourites</NavLink>
            {/* Logged in: show Profile. Logged out: show Log in instead. */}
            {user ? <NavLink to="/profile">Profile</NavLink> : <NavLink to="/login">Log in</NavLink>}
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
          <button
            className={`menu-button${isMenuOpen ? " menu-button--open" : ""}`}
            type="button"
            onClick={() => setIsMenuOpen((current) => !current)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="main-nav"
          >
            <span className="menu-button__bar" aria-hidden="true" />
            <span className="menu-button__bar" aria-hidden="true" />
            <span className="menu-button__bar" aria-hidden="true" />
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
