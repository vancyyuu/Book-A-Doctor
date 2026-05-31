import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../utils/axiosInstance";

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosInstance.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      const role = res.data.user.role;
      if (role === "admin") navigate("/admin/dashboard");
      else if (role === "doctor") navigate("/doctor/dashboard");
      else navigate("/patient/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-green-50 dark:bg-[#071a0e] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-8 shadow-sm">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-green-50">
            Welcome back 👋
          </h2>
          <p className="text-sm text-slate-500 dark:text-green-300/70 mt-1">
            Login to your account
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
            <label className="block text-xs font-medium text-slate-500 dark:text-green-300/70 mb-1.5">
              Email
            </label>
            <input
              name="email"
              type="email"
              placeholder="maria@email.com"
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 placeholder:text-slate-400 dark:placeholder:text-green-700 outline-none focus:border-green-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-green-300/70 mb-1.5">
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 text-sm bg-green-50 dark:bg-[#071a0e] border border-green-100 dark:border-green-900 rounded-lg text-slate-900 dark:text-green-50 placeholder:text-slate-400 dark:placeholder:text-green-700 outline-none focus:border-green-500 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg transition-colors mt-2 cursor-pointer"
          >
            Login
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 dark:text-green-300/70 mt-6">
          No account yet?{" "}
          <Link
            to="/register"
            className="text-green-600 dark:text-green-400 font-medium hover:underline"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
