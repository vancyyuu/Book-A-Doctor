import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";

function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([axiosInstance.get("/doctors/all")]).then(([doctorsRes]) => {
      const doctors = doctorsRes.data.doctors;
      setStats({
        total: doctors.length,
        pending: doctors.filter((d) => d.status === "pending").length,
        approved: doctors.filter((d) => d.status === "approved").length,
        rejected: doctors.filter((d) => d.status === "rejected").length,
      });
    });
  }, []);

  const statCards = [
    {
      label: "Total doctors",
      value: stats?.total ?? "—",
      icon: "👨‍⚕️",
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
      label: "Rejected",
      value: stats?.rejected ?? "—",
      icon: "❌",
      color: "bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400",
    },
  ];

  return (
    <div className="p-7">
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">
        Admin dashboard
      </p>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50 mb-8">
        ⚙️ Admin panel
      </h2>

      {/* Stats */}
      <p className="text-sm font-semibold text-slate-700 dark:text-green-200 mb-4">
        Doctor applications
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

      {/* Quick links */}
      <p className="text-sm font-semibold text-slate-700 dark:text-green-200 mb-4">
        Quick actions
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 flex flex-col items-center text-center hover:border-green-400 dark:hover:border-green-600 transition-colors">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/50 rounded-xl flex items-center justify-center text-2xl mb-3">
            👨‍⚕️
          </div>
          <p className="font-semibold text-sm text-slate-800 dark:text-green-100 mb-1">
            Manage doctors
          </p>
          <p className="text-xs text-slate-500 dark:text-green-300/60 mb-4 leading-relaxed">
            Approve or reject doctor applications.
          </p>
          <Link to="/admin/doctors">
            <button className="bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer">
              Go →
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
