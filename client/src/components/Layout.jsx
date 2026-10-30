import { NavLink } from "react-router-dom";

export default function Layout({ children }) {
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
        </div>
      </header>
      <main className="page-content">{children}</main>
      <footer className="site-footer">
        <p>&copy; 2026 Phone Sniffer</p>
      </footer>
    </>
  );
}
