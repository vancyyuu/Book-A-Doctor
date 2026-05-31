import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { getUploadUrl } from "../../utils/axiosInstance";

const ITEMS_PER_PAGE = 8;

function Pagination({ total, page, setPage }) {
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-green-100 dark:border-green-900">
      <p className="text-xs text-slate-400 dark:text-green-300/50">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="text-xs px-3 py-1.5 rounded-lg border border-green-100 dark:border-green-900 text-slate-600 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          ← Prev
        </button>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="text-xs px-3 py-1.5 rounded-lg border border-green-100 dark:border-green-900 text-slate-600 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          Next →
        </button>
      </div>
    </div>
  );
}

function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [page, setPage] = useState(1);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchAppointments = () => {
    axiosInstance
      .get(`/appointments/user/${user._id}`)
      .then((res) => setAppointments(res.data.appointments));
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const openModal = (a) => {
    setSelected(a);
    setCancelReason("");
    setCancelling(false);
  };

  const handleCancel = async () => {
    try {
      await axiosInstance.put(`/appointments/cancel/${selected._id}`, {
        cancelReason,
      });
      fetchAppointments();
      setSelected(null);
    } catch (err) {
      alert(err.response?.data?.message || "Could not cancel appointment");
    }
  };

  const badgeStyle = (status) => {
    if (status === "approved")
      return "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400";
    if (status === "rejected")
      return "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400";
    if (status === "cancelled")
      return "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400";
    return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400";
  };

  const canCancel =
    selected &&
    (selected.status === "pending" || selected.status === "approved");

  const paginated = appointments.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  return (
    <div className="p-7">
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">
        Patient
      </p>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50 mb-8">
        📋 My appointments
      </h2>

      {appointments.length === 0 ? (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-12 text-center">
          <p className="text-3xl mb-3">📭</p>
          <p className="font-semibold text-slate-700 dark:text-green-200 mb-1">
            No appointments yet
          </p>
          <p className="text-sm text-slate-400 dark:text-green-300/60">
            Book your first appointment to get started.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl overflow-hidden">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-green-50 dark:bg-[#071a0e]">
                {[
                  "Doctor",
                  "Specialization",
                  "Date",
                  "Time",
                  "Location",
                  "Status",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-slate-500 dark:text-green-300/70 px-5 py-3 border-b border-green-100 dark:border-green-900"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((a, i) => (
                <tr
                  key={a._id}
                  onClick={() => openModal(a)}
                  className={`cursor-pointer hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors ${
                    i !== paginated.length - 1
                      ? "border-b border-green-100 dark:border-green-900"
                      : ""
                  }`}
                >
                  <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-green-100">
                    {a.doctorId?.userId?.name || "N/A"}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-green-300/80">
                    {a.doctorId?.specialization || "N/A"}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-green-300/80">
                    {a.date}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-green-300/80">
                    {a.time}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-green-300/80">
                    {a.location}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${badgeStyle(a.status)}`}
                    >
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            total={appointments.length}
            page={page}
            setPage={setPage}
          />
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 w-full max-w-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-slate-800 dark:text-green-100 text-lg">
                Appointment details
              </h3>
              <button
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-green-300 text-xl leading-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-green-300/60">
                  Doctor
                </span>
                <span className="font-medium text-slate-800 dark:text-green-100">
                  {selected.doctorId?.userId?.name || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-green-300/60">
                  Specialization
                </span>
                <span className="text-slate-700 dark:text-green-200">
                  {selected.doctorId?.specialization || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-green-300/60">
                  Fees
                </span>
                <span className="text-slate-700 dark:text-green-200">
                  ₱{selected.doctorId?.fees ?? "N/A"}
                </span>
              </div>
              <div className="border-t border-green-100 dark:border-green-900 pt-3 flex justify-between">
                <span className="text-slate-500 dark:text-green-300/60">
                  Date
                </span>
                <span className="text-slate-700 dark:text-green-200">
                  {selected.date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-green-300/60">
                  Time
                </span>
                <span className="text-slate-700 dark:text-green-200">
                  {selected.time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-green-300/60">
                  Location
                </span>
                <span className="text-slate-700 dark:text-green-200 text-right max-w-[60%]">
                  {selected.location}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-green-300/60">
                  Document
                </span>
                {selected.document ? (
                  <a
                    href={getUploadUrl(selected.document)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-green-600 dark:text-green-400 hover:underline"
                  >
                    📎 View
                  </a>
                ) : (
                  <span className="text-slate-400 dark:text-green-700">
                    None
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 dark:text-green-300/60">
                  Status
                </span>
                <span
                  className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${badgeStyle(selected.status)}`}
                >
                  {selected.status}
                </span>
              </div>

              {/* Show cancel reason if already cancelled */}
              {selected.status === "cancelled" && selected.cancelReason && (
                <div className="bg-slate-50 dark:bg-slate-800/40 rounded-lg px-3 py-2.5 mt-1">
                  <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">
                    Cancelled by {selected.cancelledBy}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {selected.cancelReason}
                  </p>
                </div>
              )}
            </div>

            {/* Cancel section */}
            {canCancel && (
              <div className="mt-5 border-t border-green-100 dark:border-green-900 pt-4">
                {!cancelling ? (
                  <button
                    onClick={() => setCancelling(true)}
                    className="w-full bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 font-medium py-2.5 rounded-lg border border-red-100 dark:border-red-900 transition-colors cursor-pointer text-sm"
                  >
                    Cancel appointment
                  </button>
                ) : (
                  <div className="space-y-3">
                    <label className="block text-xs font-medium text-slate-500 dark:text-green-300/70">
                      Reason for cancellation{" "}
                      <span className="text-slate-400">(optional)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Let the doctor know why you're cancelling..."
                      className="w-full px-3 py-2 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 outline-none focus:border-green-500 transition-colors resize-none"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleCancel}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2 rounded-lg transition-colors cursor-pointer text-sm"
                      >
                        Confirm cancel
                      </button>
                      <button
                        onClick={() => setCancelling(false)}
                        className="flex-1 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 text-slate-600 dark:text-green-300 font-medium py-2 rounded-lg border border-green-100 dark:border-green-900 transition-colors cursor-pointer text-sm"
                      >
                        Go back
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MyAppointments;
