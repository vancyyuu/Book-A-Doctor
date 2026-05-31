import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import PatientModal from "../../components/PatientModal";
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

function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [cancelling, setCancelling] = useState(null); // holds appointment being cancelled
  const [cancelReason, setCancelReason] = useState("");
  const [page, setPage] = useState(1);
  const [previewPatient, setPreviewPatient] = useState(null);

  const fetchAppointments = async () => {
    try {
      const doctorRes = await axiosInstance.get("/doctors/my-profile");
      const res = await axiosInstance.get(
        `/appointments/doctor/${doctorRes.data.doctor._id}`,
      );
      console.log(
        "first appointment:",
        JSON.stringify(res.data.appointments[0], null, 2),
      );
      setAppointments(res.data.appointments);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (appointmentId, status) => {
    await axiosInstance.put(`/appointments/status/${appointmentId}`, {
      status,
    });
    fetchAppointments();
  };

  const handleCancel = async () => {
    try {
      await axiosInstance.put(`/appointments/cancel/${cancelling._id}`, {
        cancelReason,
      });
      setCancelling(null);
      setCancelReason("");
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || "Could not cancel appointment");
    }
  };

  const statusBadge = (status) => {
    if (status === "approved")
      return "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400";
    if (status === "rejected")
      return "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400";
    if (status === "cancelled")
      return "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400";
    return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400";
  };

  const paginated = appointments.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  return (
    <div className="p-7">
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">
        Doctor
      </p>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50 mb-8">
        📋 Manage appointments
      </h2>

      {appointments.length === 0 ? (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-12 text-center">
          <p className="text-3xl mb-3">📭</p>
          <p className="font-semibold text-slate-700 dark:text-green-200 mb-1">
            No appointments yet
          </p>
          <p className="text-sm text-slate-400 dark:text-green-300/60">
            Patient appointment requests will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl overflow-hidden">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-green-50 dark:bg-[#071a0e]">
                {[
                  "Patient",
                  "Email",
                  "Phone",
                  "Date",
                  "Time",
                  "Location",
                  "Document",
                  "Status",
                  "Actions",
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
                  className={`hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors ${
                    i !== paginated.length - 1
                      ? "border-b border-green-100 dark:border-green-900"
                      : ""
                  }`}
                >
                  <td
                    className="px-5 py-3.5 font-medium text-slate-800 dark:text-green-100 cursor-pointer hover:text-green-600 dark:hover:text-green-400 transition-colors"
                    onClick={() =>
                      setPreviewPatient(a.userId?._id ?? a.userId?._id)
                    }
                    title="View patient profile"
                  >
                    {a.userId?.name}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-green-300/80">
                    {a.userId?.email}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-green-300/80">
                    {a.userId?.phone || "N/A"}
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
                    {a.document ? (
                      <a
                        href={getUploadUrl(a.document)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-green-600 dark:text-green-400 text-xs hover:underline"
                      >
                        📎 View
                      </a>
                    ) : (
                      <span className="text-slate-400 dark:text-green-700 text-xs">
                        None
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div>
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${statusBadge(a.status)}`}
                      >
                        {a.status}
                      </span>
                      {a.status === "cancelled" && a.cancelReason && (
                        <p
                          className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-35 truncate"
                          title={a.cancelReason}
                        >
                          "{a.cancelReason}"
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2 flex-wrap">
                      {a.status === "pending" && (
                        <>
                          <button
                            onClick={() => updateStatus(a._id, "approved")}
                            className="bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 text-green-700 dark:text-green-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-green-100 dark:border-green-800 transition-colors cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateStatus(a._id, "rejected")}
                            className="bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900 transition-colors cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {(a.status === "pending" || a.status === "approved") && (
                        <button
                          onClick={() => {
                            setCancelling(a);
                            setCancelReason("");
                          }}
                          className="bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      {a.status === "approved" && (
                        <span className="text-xs text-slate-400 dark:text-green-700 italic">
                          Approved ✓
                        </span>
                      )}
                      {a.status === "rejected" && (
                        <span className="text-xs text-slate-400 dark:text-red-700 italic">
                          Rejected ✗
                        </span>
                      )}
                      {a.status === "cancelled" && (
                        <span className="text-xs text-slate-400 dark:text-slate-600 italic">
                          Cancelled by {a.cancelledBy || "—"}
                        </span>
                      )}
                    </div>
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

      {/* Cancel modal */}
      {cancelling && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setCancelling(null)}
        >
          <div
            className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 w-full max-w-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-slate-800 dark:text-green-100 text-lg mb-1">
              Cancel appointment
            </h3>
            <p className="text-sm text-slate-500 dark:text-green-300/60 mb-5">
              Cancelling appointment for{" "}
              <span className="font-medium text-slate-700 dark:text-green-200">
                {cancelling.userId?.name}
              </span>{" "}
              on {cancelling.date} at {cancelling.time}.
            </p>
            <label className="block text-xs font-medium text-slate-500 dark:text-green-300/70 mb-1.5">
              Reason for cancellation{" "}
              <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Let the patient know why you're cancelling..."
              className="w-full px-3 py-2 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 outline-none focus:border-green-500 transition-colors resize-none mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2.5 rounded-lg transition-colors cursor-pointer text-sm"
              >
                Confirm cancel
              </button>
              <button
                onClick={() => setCancelling(null)}
                className="flex-1 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 text-slate-600 dark:text-green-300 font-medium py-2.5 rounded-lg border border-green-100 dark:border-green-900 transition-colors cursor-pointer text-sm"
              >
                Go back
              </button>
            </div>
          </div>
        </div>
      )}
      {previewPatient && (
        <PatientModal
          userId={previewPatient}
          onClose={() => setPreviewPatient(null)}
        />
      )}
    </div>
  );
}

export default ManageAppointments;
