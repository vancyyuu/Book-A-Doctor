import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";

function PatientDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axiosInstance.get(`/appointments/user/${user._id}`).then((res) => {
      const appts = res.data.appointments;
      setStats({
        total: appts.length,
        pending: appts.filter((a) => a.status === "pending").length,
        approved: appts.filter((a) => a.status === "approved").length,
        cancelled: appts.filter((a) => a.status === "cancelled").length,
      });
    });
  }, []);

  const statCards = [
    {
      label: "Total",
      value: stats?.total ?? "—",
      icon: "📋",
      color: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Pending",
      value: stats?.pending ?? "—",
      icon: "🕐",
      color:
        "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400",
    },
    {
      label: "Approved",
      value: stats?.approved ?? "—",
      icon: "✅",
      color:
        "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400",
    },
    {
      label: "Cancelled",
      value: stats?.cancelled ?? "—",
      icon: "✕",
      color:
        "bg-slate-50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400",
    },
  ];

  const actions = [
    {
      icon: "📅",
      title: "Book appointment",
      desc: "Find a doctor and schedule a visit.",
      to: "/patient/book",
      primary: true,
    },
    {
      icon: "📋",
      title: "My appointments",
      desc: "View and track your appointment history.",
      to: "/patient/appointments",
      primary: false,
    },
    {
      icon: "🩺",
      title: "Apply as doctor",
      desc: "Submit your profile for admin approval.",
      to: "/doctor/apply",
      primary: false,
    },
  ];

  return (
    <div className="p-7">
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">
        Patient dashboard
      </p>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50 mb-8">
        Welcome back, {user.name}! 👋
      </h2>

      {/* Stats */}
      <p className="text-sm font-semibold text-slate-700 dark:text-green-200 mb-4">
        Your appointments
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <div
            key={s.label}
            className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-4 flex items-center gap-3"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${s.color}`}
            >
              {s.icon}
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800 dark:text-green-100">
                {s.value}
              </p>
              <p className="text-xs text-slate-400 dark:text-green-300/50">
                {s.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <p className="text-sm font-semibold text-slate-700 dark:text-green-200 mb-4">
        Quick actions
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {actions.map((action) => (
          <div
            key={action.title}
            className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 flex flex-col items-center text-center hover:border-green-400 dark:hover:border-green-600 transition-colors"
          >
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/50 rounded-xl flex items-center justify-center text-2xl mb-3">
              {action.icon}
            </div>
            <p className="font-semibold text-sm text-slate-800 dark:text-green-100 mb-1">
              {action.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-green-300/60 mb-4 leading-relaxed">
              {action.desc}
            </p>
            <Link to={action.to}>
              <button
                className={`text-xs font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                  action.primary
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800"
                }`}
              >
                Go →
              </button>
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl px-4 py-3 max-w-lg">
        <p className="text-xs text-yellow-700 dark:text-yellow-400 leading-relaxed">
          🔄 <span className="font-semibold">Applied as a doctor?</span> Once an
          admin approves your application, log out and log back in to access
          your doctor dashboard.
        </p>
      </div>
    </div>
  );
}

export default PatientDashboard;
