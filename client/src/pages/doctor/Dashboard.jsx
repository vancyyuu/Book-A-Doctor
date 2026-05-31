import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";

function DoctorDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [doctor, setDoctor] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get("/doctors/my-profile")
      .then(async (res) => {
        const doc = res.data.doctor;
        setDoctor(doc);
        if (doc.status === "approved") {
          const apptRes = await axiosInstance.get(
            `/appointments/doctor/${doc._id}`,
          );
          const appts = apptRes.data.appointments;
          setStats({
            total: appts.length,
            pending: appts.filter((a) => a.status === "pending").length,
            approved: appts.filter((a) => a.status === "approved").length,
            rejected: appts.filter((a) => a.status === "rejected").length,
            cancelled: appts.filter((a) => a.status === "cancelled").length,
          });
        }
      })
      .catch(() => setDoctor(null))
      .finally(() => setLoading(false));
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
      label: "Rejected",
      value: stats?.rejected ?? "—",
      icon: "❌",
      color: "bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400",
    },
    {
      label: "Cancelled",
      value: stats?.cancelled ?? "—",
      icon: "✕",
      color:
        "bg-slate-50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400",
    },
  ];

  if (loading) {
    return (
      <div className="p-7">
        <p className="text-sm text-slate-400 dark:text-green-300/50 animate-pulse">
          Loading...
        </p>
      </div>
    );
  }

  return (
    <div className="p-7">
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">
        Doctor dashboard
      </p>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50 mb-8">
        Welcome, Dr. {user.name}! 🩺
      </h2>

      {/* Approved — show stats + profile summary */}
      {doctor?.status === "approved" && (
        <>
          <p className="text-sm font-semibold text-slate-700 dark:text-green-200 mb-4">
            Appointment overview
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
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

          <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 max-w-lg shadow-sm">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/50 rounded-xl flex items-center justify-center text-2xl shrink-0">
                ✅
              </div>
              <div>
                <p className="font-semibold text-slate-800 dark:text-green-100 mb-1">
                  Account approved
                </p>
                <p className="text-sm text-slate-500 dark:text-green-300/60 leading-relaxed">
                  Your account is active. Patients can now book appointments
                  with you.
                </p>
              </div>
            </div>
            <div className="border-t border-green-100 dark:border-green-900 pt-4 grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-slate-400 dark:text-green-300/50 mb-1">
                  Specialization
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-green-200">
                  {doctor.specialization}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-green-300/50 mb-1">
                  Experience
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-green-200">
                  {doctor.experience} yrs
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-green-300/50 mb-1">
                  Fees
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-green-200">
                  ₱{doctor.fees}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Pending */}
      {doctor?.status === "pending" && (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 max-w-lg shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center text-2xl shrink-0">
              🕐
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-green-100 mb-1">
                Account pending approval
              </p>
              <p className="text-sm text-slate-500 dark:text-green-300/60 leading-relaxed">
                Your appointments and patient requests will appear here once an
                admin has approved your application.
              </p>
            </div>
          </div>
          <div className="border-t border-green-100 dark:border-green-900 mt-5 pt-4">
            <p className="text-xs text-slate-400 dark:text-green-300/50">
              💡 Tip: Make sure your profile information is complete while you
              wait for approval.
            </p>
          </div>
        </div>
      )}

      {/* Rejected */}
      {doctor?.status === "rejected" && (
        <div className="bg-white dark:bg-[#0d2b18] border border-red-100 dark:border-red-900/50 rounded-2xl p-6 max-w-lg shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center text-2xl shrink-0">
              ❌
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-green-100 mb-1">
                Application rejected
              </p>
              <p className="text-sm text-slate-500 dark:text-green-300/60 leading-relaxed">
                Your application was not approved. Please update your profile
                and contact support.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* No application */}
      {!doctor && (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 max-w-lg shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center text-2xl shrink-0">
              📋
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-green-100 mb-1">
                No application found
              </p>
              <p className="text-sm text-slate-500 dark:text-green-300/60 leading-relaxed">
                You haven't submitted a doctor application yet.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorDashboard;
