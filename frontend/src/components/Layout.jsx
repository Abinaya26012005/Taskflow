import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Circle, Clock, TrendingUp, Zap } from "lucide-react";

const Layout = ({ onLogout, user }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token");

      const { data } = await axios.get(
        "http://localhost:4000/api/tasks/gp",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setTasks(Array.isArray(data?.tasks) ? data.tasks : []);
    } catch (err) {
      setError("Unable to load tasks");
      if (err.response?.status === 401) onLogout?.();
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const stats = useMemo(() => {
    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    const pending = total - completed;
    const percentage = total ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, percentage };
  }, [tasks]);

  const StatCard = ({ title, value, icon }) => (
    <div className="
      flex items-center gap-3
      p-4 rounded-2xl
      border border-purple-100
      bg-purple-50/40
      hover:bg-purple-50
      transition
    ">
      <div className="p-2 rounded-xl bg-white text-purple-600 shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-lg font-bold text-purple-600">{value}</p>
        <p className="text-xs text-gray-500">{title}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* NAVBAR */}
      <Navbar user={user} onLogout={onLogout} />

      {/* BODY */}
      <div className="flex flex-1 max-w-[1600px] mx-auto w-full">
        {/* SIDEBAR */}
        <aside className="w-64 shrink-0 bg-white border-r sticky top-16 h-[calc(100vh-64px)]">
          <Sidebar user={user} tasks={tasks} />
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 px-6 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* CENTER */}
            <section className="lg:col-span-8 bg-white rounded-3xl border border-purple-100 p-6 shadow-sm">
              <Outlet context={{ tasks, refreshTasks: fetchTasks }} />
            </section>

            {/* RIGHT PANEL */}
            <aside className="lg:col-span-4 space-y-6">
              {/* TASK STATS */}
              <div className="rounded-3xl border border-purple-100 bg-white p-5">
                <h3 className="flex items-center gap-2 font-semibold mb-4 text-purple-700">
                  <TrendingUp className="text-purple-500" />
                  Task Statistics
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <StatCard title="Total" value={stats.total} icon={<Circle size={18} />} />
                  <StatCard title="Finished" value={stats.completed} icon={<Circle size={18} />} />
                  <StatCard title="Pending" value={stats.pending} icon={<Circle size={18} />} />
                  <StatCard title="Rate" value={`${stats.percentage}%`} icon={<Zap size={18} />} />
                </div>
              </div>

              {/* TASK PROGRESS */}
              <div className="rounded-3xl border border-purple-100 bg-white p-5">
                <div className="flex justify-between items-center mb-3">
                  <span className="flex items-center gap-2 font-semibold text-purple-700">
                    <Zap className="text-purple-500" />
                    Task Progress
                  </span>
                  <span className="text-sm text-gray-500">
                    {stats.completed}/{stats.total}
                  </span>
                </div>

                <div className="w-full bg-purple-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 transition-all"
                    style={{ width: `${stats.percentage}%` }}
                  />
                </div>

                <p className="text-xs text-right text-purple-600 mt-2">
                  {stats.percentage}% Completed
                </p>
              </div>

              {/* RECENT ACTIVITY */}
              <div className="rounded-3xl border border-purple-100 bg-white p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="flex items-center gap-2 font-semibold text-purple-700">
                    <Clock className="text-purple-500" />
                    Recent Activity
                  </h3>

                  <button className="
                    px-3 py-1
                    text-xs rounded-full
                    border border-purple-200
                    bg-purple-50
                    text-purple-600
                    hover:bg-purple-100
                    transition
                  ">
                    View all
                  </button>
                </div>

                {tasks.length === 0 ? (
                  <div className="text-center py-6 text-sm text-gray-400">
                    <Clock className="mx-auto mb-2 text-purple-300" />
                    No recent activity yet
                  </div>
                ) : (
                  <div className="space-y-2">
                    {tasks.slice(0, 3).map(task => (
                      <div
                        key={task._id}
                        className="
                          flex justify-between items-center
                          p-2 rounded-xl
                          hover:bg-purple-50
                          transition
                        "
                      >
                        <span className="truncate text-sm">
                          {task.title}
                        </span>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border
                            ${task.completed
                              ? "bg-green-50 text-green-600 border-green-200"
                              : "bg-purple-50 text-purple-600 border-purple-200"
                            }`}
                        >
                          {task.completed ? "Completed" : "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
