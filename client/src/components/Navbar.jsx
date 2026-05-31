import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

function AppNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    setUser(stored ? JSON.parse(stored) : null);
  }, [location]);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
  }, [dark]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0f4c2a] dark:bg-[#040f07] h-14 px-7 flex items-center justify-between transition-colors duration-300">
      {/* Brand */}
      <Link
        to="/"
        className="text-white font-bold text-base no-underline hover:no-underline hover:opacity-90 transition-opacity"
      >
        🏥 Book A Doctor
      </Link>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {!user ? (
          <>
            <Link
              to="/login"
              className="text-white/70 hover:text-white text-sm px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors no-underline"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors no-underline"
            >
              Register
            </Link>
          </>
        ) : (
          <>
            <Link
              to={
                user.role === "admin"
                  ? "/admin/dashboard"
                  : user.role === "doctor"
                    ? "/doctor/dashboard"
                    : "/patient/dashboard"
              }
              className="text-white/70 hover:text-white text-sm px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors no-underline"
            >
              Dashboard
            </Link>
            <span className="text-white/50 text-sm hidden sm:inline">
              Hi, {user.name.split(" ")[0]}!
            </span>
            <button
              onClick={handleLogout}
              className="text-white/70 hover:text-white text-sm px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
            >
              Logout
            </button>
          </>
        )}

        {/* Dark mode toggle */}
        <button
          onClick={() => setDark(!dark)}
          className="bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          {dark ? "☀️ Light" : "🌙 Dark"}
        </button>
      </div>
    </nav>
  );
}

export default AppNavbar;
