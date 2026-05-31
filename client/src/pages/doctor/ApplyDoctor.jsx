import { useState } from "react";
import axiosInstance from "../../utils/axiosInstance";

function ApplyDoctor() {
  const [form, setForm] = useState({
    specialization: "",
    experience: "",
    fees: "",
    timings: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post("/doctors/apply", {
        ...form,
        timings: form.timings.split(",").map((t) => t.trim()),
      });
      setMessage("Application submitted! Please wait for admin approval.");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed");
      setMessage("");
    }
  };

  const inputClass =
    "w-full px-3 py-2.5 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 placeholder:text-slate-400 dark:placeholder:text-green-700 outline-none focus:border-green-500 transition-colors";
  const labelClass =
    "block text-xs font-medium text-slate-500 dark:text-green-300/70 mb-1.5";

  const fields = [
    {
      name: "specialization",
      label: "Specialization",
      type: "text",
      placeholder: "e.g. Cardiologist",
    },
    {
      name: "experience",
      label: "Years of experience",
      type: "number",
      placeholder: "e.g. 5",
    },
    {
      name: "fees",
      label: "Consultation fee (₱)",
      type: "number",
      placeholder: "e.g. 500",
    },
  ];

  return (
    <div className="p-7">
      {/* Header */}
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">
        Doctor
      </p>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50 mb-8">
        🩺 Apply as a doctor
      </h2>

      <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 shadow-sm max-w-lg">
        {/* Info banner */}
        <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg px-4 py-3 mb-6">
          <p className="text-xs text-green-700 dark:text-green-300 leading-relaxed">
            📋 Fill out the form below to apply as a doctor. Your application
            will be reviewed by an admin before approval.
          </p>
        </div>

        {/* Alerts */}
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
          {/* Mapped fields */}
          {fields.map((f) => (
            <div key={f.name}>
              <label className={labelClass}>{f.label}</label>
              <input
                name={f.name}
                type={f.type}
                placeholder={f.placeholder}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          ))}

          {/* Timings — separate because it has a hint */}
          <div>
            <label className={labelClass}>Available timings</label>
            <input
              name="timings"
              type="text"
              placeholder="e.g. 9:00 AM, 2:00 PM"
              onChange={handleChange}
              required
              className={inputClass}
            />
            <p className="text-xs text-slate-400 dark:text-green-700 mt-1.5">
              Separate multiple times with a comma.
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors mt-2 cursor-pointer"
          >
            Submit application
          </button>
        </form>
      </div>
    </div>
  );
}

export default ApplyDoctor;
