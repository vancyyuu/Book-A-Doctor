import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    axiosInstance
      .get(`/users/notifications/${user._id}`)
      .then((res) => setNotifications(res.data.notifications.slice().reverse()))
      .finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    await axiosInstance.put(`/users/notifications/read/${user._id}`);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="p-7">
      <p className="text-sm text-slate-500 dark:text-green-300/70 mb-1">Account</p>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-green-50">
          🔔 Notifications
        </h2>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-xs text-green-600 dark:text-green-400 hover:underline cursor-pointer"
          >
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-slate-400 dark:text-green-300/50 animate-pulse">Loading...</p>
      ) : notifications.length === 0 ? (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl p-12 text-center">
          <p className="text-3xl mb-3">🔕</p>
          <p className="font-semibold text-slate-700 dark:text-green-200 mb-1">No notifications yet</p>
          <p className="text-sm text-slate-400 dark:text-green-300/60">Updates about your appointments will appear here.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0d2b18] border border-green-100 dark:border-green-900 rounded-2xl overflow-hidden">
          {notifications.map((n, i) => (
            <div
              key={i}
              className={`flex items-start gap-4 px-5 py-4 transition-colors
                ${!n.read ? "bg-green-50 dark:bg-green-900/20" : ""}
                ${i !== notifications.length - 1 ? "border-b border-green-100 dark:border-green-900" : ""}
              `}
            >
              <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${!n.read ? "bg-green-500" : "bg-transparent"}`} />
              <div className="flex-1">
                <p className={`text-sm ${!n.read ? "text-slate-800 dark:text-green-100 font-medium" : "text-slate-600 dark:text-green-300/70"}`}>
                  {n.message}
                </p>
                <p className="text-xs text-slate-400 dark:text-green-300/40 mt-1">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
