
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";

import { logout } from "../firebase";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");

  const links = [
    { name: "Home", path: "/" },
    { name: "Subjects", path: "/subjects" },
    { name: "Attendance", path: "/attendance" },
    { name: "Jobs", path: "/jobs" },
    { name: "Marks", path: "/marks" },
    { name: "Study", path: "/study" },
  ];

  const firstName =
    user?.displayName?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Student";

  async function handleLogout() {
    try {
      setError("");
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setError(error.message || "Logout failed.");
    }
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Student Hub
        </Link>

        <nav className="nav-links">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          {user?.photoURL && (
            <img
              src={user.photoURL}
              alt="Profile"
              referrerPolicy="no-referrer"
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          )}

          <span style={{ fontSize: "14px", fontWeight: "600" }}>
            {firstName}
          </span>

          <button className="button" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {error && (
          <p role="alert" style={{ color: "var(--red)", fontSize: "13px" }}>
            {error}
          </p>
        )}
      </div>
    </header>
  );
}

export default Navbar;
