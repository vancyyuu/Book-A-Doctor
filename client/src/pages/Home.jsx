import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen bg-green-50 dark:bg-[#071a0e]">
      {/* Hero */}
      <div className="text-center px-6 pt-20 pb-12">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-green-50 mb-4">
          Find & book a doctor near you
        </h1>
        <p className="text-base text-slate-500 dark:text-green-300/70 mb-8 max-w-md mx-auto">
          Trusted healthcare appointments, anytime and anywhere.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/register">
            <button className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors cursor-pointer">
              Get started
            </button>
          </Link>
          <Link to="/login">
            <button className="bg-white hover:bg-green-50 text-green-700 font-medium px-6 py-2.5 rounded-lg border border-green-200 transition-colors cursor-pointer">
              Login
            </button>
          </Link>
        </div>
      </div>

      {/* Feature cards */}
      <div className="max-w-4xl mx-auto px-6 pb-16">
        <p className="text-sm font-semibold text-slate-700 dark:text-green-200 mb-4">
          What you can do
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: "📅",
              title: "Book appointments",
              desc: "Choose a doctor and schedule your visit instantly.",
            },
            {
              icon: "🩺",
              title: "Apply as a doctor",
              desc: "Submit your profile and get verified by admin.",
            },
            {
              icon: "📋",
              title: "Track your status",
              desc: "Monitor your appointment status in real time.",
            },
            {
              icon: "🔒",
              title: "Secure & private",
              desc: "Your data is protected with JWT authentication.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-5 hover:border-green-400 transition-colors"
            >
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-xl flex items-center justify-center text-xl mb-3">
                {item.icon}
              </div>
              <p className="font-semibold text-sm text-slate-800 dark:text-green-100 mb-1">
                {item.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-green-300/60 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;
