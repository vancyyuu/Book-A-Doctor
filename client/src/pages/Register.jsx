import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  const inputClass =
    "w-full px-3 py-2.5 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 placeholder:text-slate-400 dark:placeholder:text-green-700 outline-none focus:border-green-500 transition-colors";
  const labelClass =
    "block text-xs font-medium text-slate-500 dark:text-green-300/70 mb-1.5";

  return (
    <div className="min-h-screen bg-green-50 dark:bg-[#071a0e] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-8 shadow-sm">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-green-50">
            Create account 🏥
          </h2>
          <p className="text-sm text-slate-500 dark:text-green-300/70 mt-1">
            Join Book a Doctor today
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-sm px-4 py-2.5 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Full name</label>
            <input
              name="name"
              placeholder="Maria Santos"
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              name="email"
              type="email"
              placeholder="maria@email.com"
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Password</label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              Phone{" "}
              <span className="text-slate-400 dark:text-green-700/60">
                (optional)
              </span>
            </label>
            <input
              name="phone"
              placeholder="09123456789"
              onChange={handleChange}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors mt-2 cursor-pointer"
          >
            Create account
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 dark:text-green-300/70 mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-green-600 dark:text-green-400 font-medium hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
