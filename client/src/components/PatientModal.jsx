import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";

function PatientModal({ userId, onClose }) {
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get(`/users/${userId}`)
      .then((res) => setPatient(res.data.user))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
      onClick={handleBackdrop}
    >
      <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 w-full max-w-md shadow-xl">
        {loading ? (
          <p className="text-sm text-slate-400 dark:text-green-300/50 animate-pulse text-center py-8">
            Loading...
          </p>
        ) : !patient ? (
          <p className="text-sm text-slate-400 text-center py-8">
            Patient not found.
          </p>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  {patient.name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-green-100">
                    {patient.name}
                  </h3>
                  <p className="text-sm text-green-600 dark:text-green-400 capitalize">
                    {patient.role}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-green-300 text-lg cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Info */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Full name", value: patient.name },
                { label: "Email", value: patient.email },
                { label: "Phone", value: patient.phone || "Not set" },
                { label: "Role", value: patient.role },
              ].map((f) => (
                <div
                  key={f.label}
                  className="bg-green-50 dark:bg-[#071a0e] rounded-xl p-3"
                >
                  <p className="text-xs text-slate-400 dark:text-green-300/50 mb-1">
                    {f.label}
                  </p>
                  <p
                    className={`text-sm font-semibold text-slate-700 dark:text-green-200 break-all ${f.label === "Email" ? "" : "capitalize"}`}
                  >
                    {f.value}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PatientModal;
