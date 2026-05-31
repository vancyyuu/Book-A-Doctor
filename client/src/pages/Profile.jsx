import { useState } from "react";
import axiosInstance from "../utils/axiosInstance";

function Profile() {
  const stored = JSON.parse(localStorage.getItem("user") || "{}");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: stored.name || "",
    phone: stored.phone || "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.put(`/users/update/${stored._id}`, form);
      const updated = { ...stored, ...form };
      localStorage.setItem("user", JSON.stringify(updated));
      setMessage("Profile updated successfully!");
      setError("");
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  const initials = stored.name
    ? stored.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  const inputClass =
    "w-full px-3 py-2.5 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 outline-none focus:border-green-500 transition-colors";
  const labelClass =
    "block text-xs font-medium text-slate-500 dark:text-green-300/70 mb-1.5";

  return (
    <div className="p-7 max-w-lg">
      <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-6 shadow-sm">
        {/* Avatar + name header */}
        <div className="flex items-center gap-4 mb-5 pb-5 border-b border-green-100 dark:border-green-900">
          <div className="w-14 h-14 rounded-full bg-green-600 text-white flex items-center justify-center text-lg font-bold flex-shrink-0">
            {initials}
          </div>
          <div>
            <p className="font-bold text-base text-slate-900 dark:text-green-50">
              {stored.name}
            </p>
            <p className="text-sm text-slate-500 dark:text-green-300/70">
              <span className="capitalize">{stored.role}</span> · {stored.email}
            </p>
          </div>
        </div>

        {/* View mode */}
        {!editing ? (
          <>
            {[
              { label: "Full name", value: stored.name },
              { label: "Email", value: stored.email },
              { label: "Phone", value: stored.phone || "Not set" },
              { label: "Role", value: stored.role, capitalize: true },
            ].map((field) => (
              <div
                key={field.label}
                className="flex flex-col gap-0.5 py-3 border-b border-green-100 dark:border-green-900 last:border-none"
              >
                <span className="text-xs text-slate-400 dark:text-green-300/60">
                  {field.label}
                </span>
                <span
                  className={`text-sm font-medium text-slate-800 dark:text-green-100 ${field.capitalize ? "capitalize" : ""}`}
                >
                  {field.value}
                </span>
              </div>
            ))}

            <button
              onClick={() => setEditing(true)}
              className="mt-5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              ✏️ Edit profile
            </button>
          </>
        ) : (
          /* Edit mode */
          <form onSubmit={handleSave} className="space-y-4">
            {message && (
              <div className="bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 text-sm px-4 py-2.5 rounded-lg">
                {message}
              </div>
            )}
            {error && (
              <div className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-sm px-4 py-2.5 rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label className={labelClass}>Full name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Save changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 text-slate-700 dark:text-green-300 text-sm font-medium py-2.5 rounded-lg border border-green-100 dark:border-green-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Profile;
