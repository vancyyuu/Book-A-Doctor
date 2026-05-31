import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    setUser(stored ? JSON.parse(stored) : null);
  }, [location]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  const initials = (name) =>
    name
      ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
      : "?";

  const navLink = (to, icon, label) => {
    const active = location.pathname === to;
    return (
      <Link
        to={to}
        className={`flex items-center gap-2.5 px-3 py-2 mx-2 rounded-lg text-sm transition-colors
          ${active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/7 hover:text-white"}`}
      >
        <i className={`ti ${icon} text-base w-4 shrink-0`} aria-hidden="true" />
        {label}
      </Link>
    );
  };

  const sectionLabel = (label) => (
    <p className="px-5 pt-4 pb-1 text-[10px] font-semibold tracking-widest uppercase text-white/30">
      {label}
    </p>
  );

  const patientLinks = (
    <>
      {sectionLabel("Menu")}
      {navLink("/patient/dashboard", "ti-layout-dashboard", "Dashboard")}
      {navLink("/patient/book", "ti-calendar-plus", "Book appointment")}
      {navLink("/patient/appointments", "ti-clipboard-list", "My appointments")}
    </>
  );

  const doctorLinks = (
    <>
      {sectionLabel("Menu")}
      {navLink("/doctor/dashboard", "ti-layout-dashboard", "Dashboard")}
      {navLink("/doctor/appointments", "ti-clipboard-list", "Manage appointments")}
    </>
  );

  const adminLinks = (
    <>
      {sectionLabel("Menu")}
      {navLink("/admin/dashboard", "ti-layout-dashboard", "Dashboard")}
      {navLink("/admin/doctors", "ti-users", "Manage doctors")}
    </>
  );

  const noLayout = ["/", "/login", "/register"].includes(location.pathname);
  if (noLayout) return <>{children}</>;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-57.5 bg-[#0f4c2a] dark:bg-[#040f07] fixed top-0 left-0 bottom-0 flex flex-col z-50 transition-colors duration-300">
        {/* Brand */}
        <div className="px-5 py-5 border-b border-white/8">
          <Link
            to={
              user?.role === "admin" ? "/admin/dashboard"
              : user?.role === "doctor" ? "/doctor/dashboard"
              : user ? "/patient/dashboard"
              : "/"
            }
            className="text-white font-bold text-base flex items-center gap-2 no-underline hover:no-underline hover:opacity-90 transition-opacity"
          >
            🏥 Book A Doctor
          </Link>
          <p className="text-white/30 text-[11px] mt-1">Healthcare platform</p>
        </div>

        {/* Nav links */}
        <div className="flex-1 overflow-y-auto py-2">
          {user?.role === "patient" && patientLinks}
          {user?.role === "doctor" && doctorLinks}
          {user?.role === "admin" && adminLinks}

          {sectionLabel("Account")}
          {navLink("/profile", "ti-user", "My profile")}
          {navLink("/notifications", "ti-bell", "Notifications")}
          {/* Apply as Doctor — only for patients */}
          {user?.role === "patient" &&
            navLink("/doctor/apply", "ti-stethoscope", "Apply as doctor")}
        </div>

        {/* User footer */}
        <div className="p-3 border-t border-white/8">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer group"
            title="Logout"
          >
            <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {user ? initials(user.name) : "?"}
            </div>
            <div className="text-left">
              <p className="text-white text-xs font-medium leading-tight">{user?.name}</p>
              <p className="text-white/40 text-[10px] capitalize">{user?.role}</p>
            </div>
            <i className="ti ti-logout text-white/30 group-hover:text-red-400 text-sm ml-auto transition-colors" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="ml-57.5 flex-1 flex flex-col min-h-screen">
        {/* Topbar */}
        <div className="sticky top-0 z-40 bg-white dark:bg-[#0d2b18] border-b border-green-100 dark:border-green-900 px-6 h-14 flex items-center justify-between transition-colors">
          <span className="text-sm font-semibold text-slate-800 dark:text-green-100">
            {location.pathname.split("/").filter(Boolean).map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(" › ")}
          </span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400 dark:text-green-300/60">
              Hi, {user?.name?.split(" ")[0]}!
            </span>
            <button
              onClick={() => setDark(!dark)}
              className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/60 transition-colors cursor-pointer"
            >
              {dark ? "☀️ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>

        {/* Page content */}
        <div className="flex-1 bg-green-50 dark:bg-[#071a0e] transition-colors">
          {children}
        </div>
      </div>
    </div>
  );
}

export default Layout;
