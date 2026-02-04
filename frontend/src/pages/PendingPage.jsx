import React, { useMemo, useState } from "react";
import { layoutClasses } from "../assets/dummy";
import { useOutletContext } from "react-router-dom";
import { ListCheck, Filter, Plus, Clock } from "lucide-react";
import TaskItem from "../components/TaskItem";
import TaskModal from "../components/TaskModal";

const PendingPage = () => {
  /* ---------- CONTEXT ---------- */
  const { tasks = [], refreshTasks } = useOutletContext();

  /* ---------- STATE ---------- */
  const [sortBy, setSortBy] = useState("newest");
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  /* ---------- ACTIONS ---------- */

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:4000/api/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      refreshTasks();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const handleToggleComplete = async (id, completed) => {
    try {
      await fetch(`http://localhost:4000/api/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ completed: !completed }),
      });

      refreshTasks(); // ✅ refresh list
    } catch (err) {
      console.error("Toggle failed", err);
    }
  };

  /* ---------- SORT + FILTER ---------- */

  const sortedPendingTasks = useMemo(() => {
    const filtered = tasks.filter(
      (t) =>
        !t.completed ||
        (typeof t.completed === "string" &&
          t.completed.toLowerCase() === "no")
    );

    return [...filtered].sort((a, b) => {
      if (sortBy === "newest")
        return new Date(b.createdAt) - new Date(a.createdAt);

      if (sortBy === "oldest")
        return new Date(a.createdAt) - new Date(b.createdAt);

      const order = { high: 3, medium: 2, low: 1 };
      return (
        order[b.priority?.toLowerCase()] -
        order[a.priority?.toLowerCase()]
      );
    });
  }, [tasks, sortBy]);

  return (
    <div className={layoutClasses.container}>
      <div className={layoutClasses.wrapper}>

        {/* ---------- HEADER ---------- */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListCheck className="text-purple-500 w-5 h-5" />
            <h1 className="text-2xl font-bold text-gray-800">
              Pending Task
            </h1>
          </div>

          {/* SORT BAR */}
          <div className="flex items-center bg-white border rounded-full px-3 py-1 shadow-sm">
            <div className="flex items-center gap-1 text-sm mr-1">
              <Filter className="w-4 h-4 text-purple-600" />
              <span>Sort by:</span>
            </div>

            {[
              { id: "newest", label: "Newest" },
              { id: "oldest", label: "Oldest" },
              { id: "priority", label: "Priority" },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSortBy(opt.id)}
                className={`px-2.5 py-0.5 text-sm rounded-full transition ${
                  sortBy === opt.id
                    ? "bg-purple-100 text-purple-600 font-medium"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* ---------- SUBTITLE ---------- */}
        <p className="text-sm text-gray-500 mt-1 ml-7">
          {sortedPendingTasks.length} task
          {sortedPendingTasks.length !== 1 && "s"} needing your attention
        </p>

        {/* ---------- ADD NEW ---------- */}
        <div
          className={`${layoutClasses.addBox} mt-4`}
          onClick={() => setShowModal(true)}
        >
          <div className="flex items-center justify-center gap-2 text-gray-500 hover:text-purple-600">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm">
              <Plus className="text-purple-500" size={18} />
            </div>
            <span className="font-medium">Add New Task</span>
          </div>
        </div>
      </div>

      {/* ---------- TASK LIST ---------- */}
      <div className="space-y-4 mt-4">
        {sortedPendingTasks.length === 0 ? (
          <div className={layoutClasses.emptyState}>
            <div className="max-w-xs mx-auto py-6 text-center">
              <div className={layoutClasses.emptyIconBg}>
                <Clock className="w-8 h-8 text-purple-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                All caught up!
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                No pending tasks – great work!
              </p>
              <button
                onClick={() => setShowModal(true)}
                className={layoutClasses.emptyBtn}
              >
                Create new Task
              </button>
            </div>
          </div>
        ) : (
          sortedPendingTasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              showCompleteCheckbox
              onDelete={() => handleDelete(task._id)}
              onEdit={() => {
                setSelectedTask(task);
                setShowModal(true);
              }}
              onToggleComplete={() =>
                handleToggleComplete(task._id, task.completed)
              }
            />
          ))
        )}
      </div>

      {/* ---------- MODAL ---------- */}
      <TaskModal
        isOpen={showModal || !!selectedTask}
        taskToEdit={selectedTask}
        onClose={() => {
          setShowModal(false);
          setSelectedTask(null);
          refreshTasks();
        }}
      />
    </div>
  );
};

export default PendingPage;
