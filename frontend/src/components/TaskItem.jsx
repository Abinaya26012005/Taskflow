import React, { useEffect, useState } from "react";
import { CheckCircle, MoreVertical, Pencil, Trash2 } from "lucide-react";
import axios from "axios";
import { getPriorityColor, TI_CLASSES } from "../assets/dummy";
import TaskModal from "./TaskModal";

const API_BASE = "http://localhost:4000/api/tasks";

const TaskItem = ({
  task,
  onRefresh,
  showCompleteCheckbox = true,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  /* ---------- SYNC COMPLETED STATE ---------- */
  useEffect(() => {
    setIsCompleted(
      task.completed === true ||
        task.completed === 1 ||
        (typeof task.completed === "string" &&
          task.completed.toLowerCase() === "yes")
    );
  }, [task.completed]);

  /* ---------- AUTH ---------- */
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("No auth token");
    return { Authorization: `Bearer ${token}` };
  };

  /* ---------- TOGGLE COMPLETE (✅ FIXED) ---------- */
  const handleToggleComplete = async () => {
    try {
      await axios.put(
        `${API_BASE}/${task._id}/gp`,   // ✅ correct route
        { completed: !isCompleted },
        { headers: getAuthHeaders() }
      );

      setIsCompleted((p) => !p); // instant UI feedback
      onRefresh?.();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert("Failed to update task");
    }
  };

  /* ---------- DELETE (✅ FIXED) ---------- */
  const handleDelete = async () => {
    if (!window.confirm("Delete this task?")) return;

    try {
      await axios.delete(`${API_BASE}/${task._id}/gp`, {
        headers: getAuthHeaders(),
      });
      onRefresh?.();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert("Failed to delete task");
    }
  };

  const borderColor = isCompleted
    ? "border-green-500"
    : getPriorityColor(task.priority).split(" ")[0];

  return (
    <>
      <div className={`${TI_CLASSES.wrapper} ${borderColor}`}>
        {/* ---------- HEADER ---------- */}
        <div className="flex items-start justify-between">
          <div className="flex gap-3">
            {showCompleteCheckbox && (
              <button onClick={handleToggleComplete}>
                <CheckCircle
                  className={`w-5 h-5 cursor-pointer transition ${
                    isCompleted
                      ? "text-green-500"
                      : "text-gray-300 hover:text-purple-500"
                  }`}
                />
              </button>
            )}

            <div>
              <h3
                className={`font-semibold ${
                  isCompleted
                    ? "line-through text-gray-400"
                    : "text-gray-800"
                }`}
              >
                {task.title}
              </h3>

              {task.description && (
                <p className="text-sm text-gray-500 mt-1">
                  {task.description}
                </p>
              )}
            </div>
          </div>

          {/* ---------- MENU ---------- */}
          <div className="relative">
            <button
              onClick={() => setShowMenu((p) => !p)}
              className="text-gray-400 hover:text-gray-600"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-32 bg-white shadow-lg rounded border z-20">
                <button
                  onClick={() => {
                    setShowEditModal(true);
                    setShowMenu(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 w-full text-sm hover:bg-gray-100"
                >
                  <Pencil className="w-4 h-4" /> Edit
                </button>

                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-3 py-2 w-full text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ---------- FOOTER ---------- */}
        <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
          <span
            className={`px-2 py-1 rounded ${getPriorityColor(
              task.priority
            )}`}
          >
            {task.priority}
          </span>

          {task.dueDate && (
            <span>
              Due: {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {/* ---------- EDIT MODAL ---------- */}
      {showEditModal && (
        <TaskModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          taskToEdit={task}
          onSave={onRefresh}
        />
      )}
    </>
  );
};

export default TaskItem;
