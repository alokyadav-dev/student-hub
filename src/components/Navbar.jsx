
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  const links = [
    { name: "Home", path: "/" },
    { name: "Subjects", path: "/subjects" },
    { name: "Attendance", path: "/attendance" },
    { name: "Jobs", path: "/jobs" },
    { name: "Marks", path: "/marks" },
    { name: "Study", path: "/study" },
  ];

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
      </div>
    </header>
  );
}

export default Navbar;
