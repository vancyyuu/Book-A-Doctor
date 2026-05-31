import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import DoctorModal from "../../components/DoctorModal";

const TIME_SLOTS = [
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
];

function BookAppointment() {
  const routerLocation = useLocation();
  const preselectedDoctorId = routerLocation.state?.preselectedDoctorId || "";

  const [allDoctors, setAllDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsFetchError, setDoctorsFetchError] = useState("");
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [form, setForm] = useState({
    doctorId: preselectedDoctorId,
    date: "",
    time: "",
    location: "",
  });
  const [previewDoctor, setPreviewDoctor] = useState(null);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    axiosInstance
      .get("/doctors/approved")
      .then((res) => setAllDoctors(res.data.doctors))
      .catch(() =>
        setDoctorsFetchError("Failed to load doctors. Please refresh."),
      )
      .finally(() => setDoctorsLoading(false));
  }, []);

  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest("#doctor-dropdown")) setDropdownOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const filteredDoctors = allDoctors.filter((doc) => {
    const q = search.toLowerCase();
    return (
      doc.userId?.name?.toLowerCase().includes(q) ||
      doc.specialization?.toLowerCase().includes(q)
    );
  });

  const selectedDoctor = allDoctors.find((d) => d._id === form.doctorId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("doctorId", form.doctorId);
    formData.append("date", form.date);
    formData.append("time", form.time);
    formData.append("location", form.location);
    if (file) formData.append("document", file);
    try {
      await axiosInstance.post("/appointments/book", formData);
      setMessage("Appointment booked successfully!");
      setError("");
      setForm({ doctorId: "", date: "", time: "", location: "" });
      setFile(null);
      setSearch("");
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed");
      setMessage("");
    }
  };

  const inputClass =
    "w-full px-3 py-2.5 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 outline-none focus:border-green-500 transition-colors";
  const labelClass =
    "block text-xs font-medium text-slate-500 dark:text-green-300/70 mb-1.5";

  return (
    <div className="p-7">
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">
        Patient
      </p>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50 mb-8">
        📅 Book an appointment
      </h2>

      <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 shadow-sm max-w-lg">
        {message && (
          <div className="bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 text-sm px-4 py-2.5 rounded-lg mb-4">
            ✅ {message}
          </div>
        )}
        {error && (
          <div className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-sm px-4 py-2.5 rounded-lg mb-4">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Doctor searchable dropdown */}
          <div>
            <label className={labelClass}>Select doctor</label>
            {doctorsLoading && (
              <p className="text-sm text-slate-400 dark:text-green-700 py-2">
                Loading doctors...
              </p>
            )}
            {doctorsFetchError && (
              <p className="text-sm text-red-500 dark:text-red-400 py-2">
                {doctorsFetchError}
              </p>
            )}
            <div className="relative" id="doctor-dropdown">
              <div
                className={`${inputClass} flex items-center justify-between cursor-pointer`}
                onClick={() => setDropdownOpen((o) => !o)}
              >
                {selectedDoctor ? (
                  <span className="text-slate-800 dark:text-green-100">
                    Dr. {selectedDoctor.userId?.name} —{" "}
                    {selectedDoctor.specialization} (₱{selectedDoctor.fees})
                  </span>
                ) : (
                  <span className="text-slate-400 dark:text-green-700">
                    — Choose a doctor —
                  </span>
                )}
                <span className="text-slate-400 text-xs ml-2">
                  {dropdownOpen ? "▲" : "▼"}
                </span>
              </div>

              {dropdownOpen && (
                <div className="absolute z-50 mt-1 w-full bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-xl shadow-lg overflow-hidden">
                  <div className="p-2 border-b border-green-100 dark:border-green-900">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Search by name or specialization..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 outline-none focus:border-green-500 transition-colors"
                    />
                  </div>
                  <ul className="max-h-56 overflow-y-auto">
                    {filteredDoctors.length === 0 ? (
                      <li className="px-4 py-3 text-sm text-slate-400 dark:text-green-700">
                        No doctors match your search
                      </li>
                    ) : (
                      filteredDoctors.map((doc) => (
                        <li
                          key={doc._id}
                          onClick={() => {
                            setForm({
                              ...form,
                              doctorId: doc._id,
                              location: "",
                            });
                            setDropdownOpen(false);
                            setSearch("");
                          }}
                          className={`px-4 py-3 cursor-pointer hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors border-b border-green-50 dark:border-green-900/50 last:border-0
                            ${form.doctorId === doc._id ? "bg-green-50 dark:bg-green-900/30" : ""}`}
                        >
                          <p className="text-sm font-medium text-slate-800 dark:text-green-100">
                            Dr. {doc.userId?.name}
                          </p>
                          <p className="text-xs text-slate-400 dark:text-green-300/50 mt-0.5">
                            {doc.specialization} · ₱{doc.fees} ·{" "}
                            {doc.experience} yrs exp
                          </p>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Selected doctor info card */}
          {selectedDoctor && (
            <div className="bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-xl p-3 text-sm flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-700 dark:text-green-200">
                  Dr. {selectedDoctor.userId?.name}
                </p>
                <p className="text-xs text-slate-400 dark:text-green-300/50">
                  {selectedDoctor.specialization} · ₱{selectedDoctor.fees}
                </p>
              </div>
              <button
                onClick={() => setPreviewDoctor(selectedDoctor._id)}
                className="text-xs text-green-600 dark:text-green-400 hover:underline cursor-pointer"
              >
                View profile →
              </button>
            </div>
          )}

          {/* Location */}
          {selectedDoctor && (
            <div>
              <label className={labelClass}>Clinic / location</label>
              <input
                type="text"
                className={inputClass}
                placeholder="e.g. St. Luke's Medical Center, Room 204"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
          )}

          {/* Date */}
          <div>
            <label className={labelClass}>Preferred date</label>
            <input
              type="date"
              className={inputClass}
              value={form.date}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>

          {/* Time */}
          <div>
            <label className={labelClass}>Preferred time</label>
            <select
              className={inputClass}
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              required
            >
              <option value="">— Choose a time slot —</option>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          {/* File upload */}
          <div>
            <label className={labelClass}>
              Upload document{" "}
              <span className="text-slate-400 dark:text-green-700/60">
                (optional)
              </span>
            </label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-sm text-slate-500 dark:text-green-300/70
                file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0
                file:text-xs file:font-medium file:cursor-pointer
                file:bg-green-100 file:text-green-700
                dark:file:bg-green-900/50 dark:file:text-green-300
                hover:file:bg-green-200 dark:hover:file:bg-green-900
                bg-green-50 dark:bg-[#071a0e] border border-green-100
                dark:border-green-900 rounded-lg px-3 py-2
                outline-none transition-colors"
            />
            {file && (
              <p className="text-xs text-green-600 dark:text-green-400 mt-1.5">
                📎 {file.name}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors mt-2 cursor-pointer"
          >
            Book appointment
          </button>
        </form>
      </div>
      {previewDoctor && (
        <DoctorModal
          doctorId={previewDoctor}
          onClose={() => setPreviewDoctor(null)}
        />
      )}
    </div>
  );
}

export default BookAppointment;
