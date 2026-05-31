import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";

function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);

  const fetchDoctors = async () => {
    const res = await axiosInstance.get("/doctors/all");
    setDoctors(res.data.doctors);
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const updateStatus = async (doctorId, status) => {
    await axiosInstance.put(`/doctors/status/${doctorId}`, { status });
    fetchDoctors();
  };

  const statusBadge = (status) => {
    if (status === "approved")
      return "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400";
    if (status === "rejected")
      return "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400";
    return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400";
  };

  return (
    <div className="p-7">
      {/* Header */}
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">
        Admin
      </p>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50 mb-8">
        👨‍⚕️ Manage doctors
      </h2>

      {doctors.length === 0 ? (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-12 text-center">
          <p className="text-3xl mb-3">👨‍⚕️</p>
          <p className="font-semibold text-slate-700 dark:text-green-200 mb-1">
            No applications yet
          </p>
          <p className="text-sm text-slate-400 dark:text-green-300/60">
            Doctor applications will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl overflow-hidden">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-green-50 dark:bg-[#071a0e]">
                {[
                  "Name",
                  "Specialization",
                  "Experience",
                  "Fee",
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
              {doctors.map((doc, i) => (
                <tr
                  key={doc._id}
                  className={`hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors ${
                    i !== doctors.length - 1
                      ? "border-b border-green-100 dark:border-green-900"
                      : ""
                  }`}
                >
                  <td className="px-5 py-3.5 font-medium text-slate-800 dark:text-green-100">
                    {doc.userId?.name}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-green-300/80">
                    {doc.specialization}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-green-300/80">
                    {doc.experience} yrs
                  </td>
                  <td className="px-5 py-3.5 font-medium text-green-700 dark:text-green-400">
                    ₱{doc.fees}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${statusBadge(doc.status)}`}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      {doc.status === "pending" && (
                        <>
                          <button
                            onClick={() => updateStatus(doc._id, "approved")}
                            className="bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 text-green-700 dark:text-green-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-green-100 dark:border-green-800 transition-colors cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateStatus(doc._id, "rejected")}
                            className="bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900 transition-colors cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {doc.status === "approved" && (
                        <button
                          onClick={() => updateStatus(doc._id, "rejected")}
                          className="bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900 transition-colors cursor-pointer"
                        >
                          Revoke
                        </button>
                      )}
                      {doc.status === "rejected" && (
                        <button
                          onClick={() => updateStatus(doc._id, "approved")}
                          className="bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 text-green-700 dark:text-green-400 text-xs font-medium px-3 py-1.5 rounded-lg border border-green-100 dark:border-green-800 transition-colors cursor-pointer"
                        >
                          Re-approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ManageDoctors;
