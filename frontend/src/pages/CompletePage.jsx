import React, { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { CT_CLASSES, SORT_OPTIONS } from "../assets/dummy";
import { CheckCircle, CheckCircle2, Filter } from "lucide-react";
import TaskItem from "../components/TaskItem";

const CompletePage = () => {
  const { tasks = [], refreshTasks } = useOutletContext();
  const [sortBy, setSortBy] = useState("newest");

  /* ---------- FILTER + SORT COMPLETED TASKS ---------- */
  const sortedCompletedTasks = useMemo(() => {
    const completed = tasks.filter((task) =>
      [true, 1, "yes"].includes(
        typeof task.completed === "string"
          ? task.completed.toLowerCase()
          : task.completed
      )
    );

    return [...completed].sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sortBy === "priority") {
        const order = { high: 3, medium: 2, low: 1 };
        return (
          order[b.priority?.toLowerCase()] -
          order[a.priority?.toLowerCase()]
        );
      }

      return 0;
    });
  }, [tasks, sortBy]);

  return (
    <div className={CT_CLASSES.page}>

      {/* ---------- HEADER ---------- */}
      <div className={`${CT_CLASSES.header} flex items-start justify-between gap-4`}>
        
        {/* LEFT */}
        <div className="flex-1 min-w-0">
          <h1 className="flex items-center gap-2 text-lg md:text-xl font-semibold text-gray-900">
            <CheckCircle className="text-purple-500 w-5 h-5 md:w-6 md:h-6 shrink-0" />
            <span>Completed Tasks</span>
          </h1>

          <p className={`${CT_CLASSES.subtitle} mt-1`}>
            {sortedCompletedTasks.length} task
            {sortedCompletedTasks.length !== 1 && "s"} marked as complete
          </p>
        </div>

        {/* RIGHT: SORT */}
        <div className="shrink-0">
          <div className={CT_CLASSES.sortContainer}>
            <div className={CT_CLASSES.sortBox}>
              <div className={CT_CLASSES.filterLabel}>
                <Filter className="w-4 h-4 text-purple-500" />
                <span className="text-xs md:text-sm">Sort by:</span>
              </div>

              <div className={CT_CLASSES.btnGroup}>
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setSortBy(opt.id)}
                    className={[
                      CT_CLASSES.btnBase,
                      sortBy === opt.id
                        ? CT_CLASSES.btnActive
                        : CT_CLASSES.btnInactive,
                    ].join(" ")}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- TASK LIST / EMPTY STATE ---------- */}
      <div className={`${CT_CLASSES.list} mt-6`}>
        {sortedCompletedTasks.length === 0 ? (
          <div className={CT_CLASSES.emptyState}>
            <div className={CT_CLASSES.emptyIconWrapper}>
              <CheckCircle2 className="w-6 h-6 md:w-8 md:h-8 text-purple-500" />
            </div>

            <h3 className={CT_CLASSES.emptyTitle}>
              No Completed Tasks Yet
            </h3>

            <p className={CT_CLASSES.emptyText}>
              Complete some tasks and they'll appear here
            </p>
          </div>
        ) : (
          sortedCompletedTasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              showCompleteCheckbox={false}
              onRefresh={refreshTasks}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default CompletePage;
