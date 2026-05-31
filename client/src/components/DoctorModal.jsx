import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";

function DoctorModal({ doctorId, onClose }) {
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get(`/doctors/${doctorId}`)
      .then((res) => setDoctor(res.data.doctor))
      .finally(() => setLoading(false));
  }, [doctorId]);

  // Close on backdrop click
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
        ) : !doctor ? (
          <p className="text-sm text-slate-400 text-center py-8">
            Doctor not found.
          </p>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-xl shrink-0">
                  🩺
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-green-100">
                    Dr. {doctor.userId?.name}
                  </h3>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    {doctor.specialization}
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

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: "Experience", value: `${doctor.experience} years` },
                { label: "Consultation fee", value: `₱${doctor.fees}` },
                { label: "Email", value: doctor.userId?.email },
                { label: "Phone", value: doctor.userId?.phone || "N/A" },
              ].map((f) => (
                <div
                  key={f.label}
                  className="bg-green-50 dark:bg-[#071a0e] rounded-xl p-3"
                >
                  <p className="text-xs text-slate-400 dark:text-green-300/50 mb-1">
                    {f.label}
                  </p>
                  <p className="text-sm font-semibold text-slate-700 dark:text-green-200 break-all">
                    {f.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Timings */}
            {doctor.timings?.length > 0 && (
              <div className="mb-5">
                <p className="text-xs text-slate-400 dark:text-green-300/50 mb-2">
                  Available timings
                </p>
                <div className="flex flex-wrap gap-2">
                  {doctor.timings.map((t, i) => (
                    <span
                      key={i}
                      className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs font-medium px-2.5 py-1 rounded-lg"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Book button */}
            <button
              onClick={() => {
                onClose();
                navigate("/patient/book", {
                  state: { preselectedDoctorId: doctor._id },
                });
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-xl transition-colors cursor-pointer text-sm"
            >
              📅 Book appointment with Dr. {doctor.userId?.name}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default DoctorModal;
