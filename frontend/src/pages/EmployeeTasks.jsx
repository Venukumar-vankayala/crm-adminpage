
import React, { useEffect, useState } from "react";

export default function EmployeeTasks({ employeeId }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!employeeId) return;

    const loadTasks = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/employee/${encodeURIComponent(employeeId)}/tasks`
        );
        const data = await res.json();
        setTasks(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch tasks", err);
      }
    };

    loadTasks();
  }, [employeeId]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
      <h3 className="text-lg font-bold mb-4 border-b pb-2 text-gray-800">
        📋 My Tasks
      </h3>

      {tasks.length === 0 ? (
        <p className="text-gray-500 italic">No tasks assigned yet.</p>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <div
              key={t.id}
              className="p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 bg-gray-50"
            >
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-900 text-sm">
                  {t.task_title}
                </span>
                <span
                  className={`px-2 py-1 text-xs rounded-full font-medium ${
                    t.status === "Completed"
                      ? "bg-green-100 text-green-700"
                      : t.status === "In Progress"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {t.status}
                </span>
              </div>

              <p className="text-xs text-gray-600 mt-2 leading-snug">
                {t.task_description}
              </p>

              <div className="text-xs text-gray-500 mt-3 flex gap-4">
                <span>📅 {t.task_date || "—"}</span>
                <span>⏰ {t.task_time || "—"}</span>
              </div>

              <div className="text-xs text-gray-400 mt-2">
                Assigned by: {t.assigned_by || "—"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
