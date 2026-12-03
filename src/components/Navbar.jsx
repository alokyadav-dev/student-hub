import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";

import { logout } from "../firebase";
import { useAuth } from "../context/AuthContext";
import Icon from "./Icon";

const LINKS = [
  { name: "Home", path: "/", icon: "home" },
  { name: "Subjects", path: "/subjects", icon: "book" },
  { name: "Attendance", path: "/attendance", icon: "calendar" },
  { name: "Jobs", path: "/jobs", icon: "briefcase" },
  { name: "Marks", path: "/marks", icon: "chart" },
  { name: "Study", path: "/study", icon: "cap" },
];

// Dark / light theme. The choice is saved in the browser.
function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute("data-theme") || "dark"
  );

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", next);

    try {
      localStorage.setItem("sh-theme", next);
    } catch {
      // saving is optional, ignore errors
    }

    // Color of the phone browser bar
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#0b1119" : "#f3f6fb");

    setTheme(next);
  }

  return [theme, toggleTheme];
}

// Profile photo, or the first letter of the name
function Avatar({ user, name }) {
  if (user?.photoURL) {
    return (
      <img
        className="avatar"
        src={user.photoURL}
        alt=""
        referrerPolicy="no-referrer"
      />
    );
  }

  return <span className="avatar">{name.charAt(0).toUpperCase()}</span>;
}

function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [theme, toggleTheme] = useTheme();

  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const firstName =
    user?.displayName?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Student";

  const fullName = user?.displayName || firstName;

  const themeLabel = theme === "dark" ? "Light mode" : "Dark mode";
  const themeIcon = theme === "dark" ? "sun" : "moon";

  async function handleLogout() {
    try {
      setError("");
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message || "Logout failed.");
      setLoggingOut(false);
    }
  }

  return (
    <>
      {/* Desktop: left sidebar */}
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="logo-mark">
            <Icon name="cap" />
          </span>
          Student Hub
        </Link>

        <nav className="side-nav">
          {LINKS.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <Icon name={link.icon} />
              {link.name}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <Avatar user={user} name={firstName} />
            <div className="user-text">
              <p className="user-name">{fullName}</p>
              <p className="user-sub">Student</p>
            </div>
          </div>

          <button className="button button-ghost" onClick={toggleTheme}>
            <Icon name={themeIcon} />
            {themeLabel}
          </button>

          <button
            className="button button-ghost"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <Icon name="logout" />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>

          {error && (
            <p role="alert" className="nav-error">
              {error}
            </p>
          )}
        </div>
      </aside>

      {/* Phone and tablet: top bar */}
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="logo-mark">
            <Icon name="cap" />
          </span>
          Student Hub
        </Link>

        <div className="topbar-right">
          <button
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
          >
            <Icon name={themeIcon} />
          </button>
          <button
            className="icon-btn"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-label="Log out"
            title="Log out"
          >
            <Icon name="logout" />
          </button>
        </div>
      </header>

      {/* Phone and tablet: bottom tab bar */}
      <nav className="bottom-nav">
        {LINKS.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            className={({ isActive }) =>
              isActive ? "bottom-item active" : "bottom-item"
            }
          >
            <Icon name={link.icon} />
            <span>{link.name}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export default Navbar;