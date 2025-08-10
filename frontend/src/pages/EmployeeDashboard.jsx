

import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaIdBadge,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaAddressCard,
  FaGraduationCap,
  FaTools,
  FaRupeeSign,
  FaUserTie,
  FaTasks
} from "react-icons/fa";
import EmployeeTasks from "./EmployeeTasks";

export default function EmployeeDashboard({ employee }) {
  const [showStatus, setShowStatus] = useState(false);
  const [taskStatus, setTaskStatus] = useState(employee.task_status || "");
  const [message, setMessage] = useState("");
  const [employeeId, setEmployeeId] = useState(employee?.employee_id || "");

  // Ensure employeeId is always set
  useEffect(() => {
    if (!employeeId) {
      const storedId = localStorage.getItem("employeeId");
      if (storedId) setEmployeeId(storedId);
    }
  }, [employeeId]);

  const handleTaskStatusUpdate = async () => {
    if (!taskStatus) {
      setMessage("⚠️ Please select a status first.");
      return;
    }

    try {
      await axios.put("http://localhost:5000/api/employee/update-task-status", {
        employee_id: employeeId,
        task_status: taskStatus
      });
      setMessage("✅ Task status updated successfully!");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to update task status.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#8FACEF] via-[#6AB8A4] to-white p-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow-md flex flex-col md:flex-row justify-between items-center border-l-4 border-[#0E9687]">
        <div className="text-center md:text-left">
          <h2 className="text-2xl font-bold text-[#0E9687]">
            Welcome, {employee.name}
          </h2>
          <p className="text-sm text-gray-600 flex items-center justify-center md:justify-start gap-2">
            <FaUserTie className="text-[#6AB8A4]" /> {employee.designation}
          </p>
        </div>
        <img
          src={`http://localhost:5000${employee.photo_url}`}
          alt="Employee"
          className="w-24 h-24 object-cover rounded-full border-2 border-[#0E9687] shadow-md mt-4 md:mt-0"
        />
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Left: Employee Info */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-[#6AB8A4]">
          <h3 className="text-xl font-semibold text-[#0E9687] mb-4">
            Employee Details
          </h3>
          <div className="space-y-3">
            {[
              { icon: <FaIdBadge />, label: "Employee ID", value: employee.employee_id },
              { icon: <FaEnvelope />, label: "Email", value: employee.email },
              { icon: <FaPhone />, label: "Phone", value: employee.phone_no },
              { icon: <FaCalendarAlt />, label: "Joining Date", value: employee.joining_date },
              { icon: <FaMapMarkerAlt />, label: "Location", value: employee.location },
              { icon: <FaAddressCard />, label: "Address", value: `${employee.address}, ${employee.pincode}` },
              { icon: <FaGraduationCap />, label: "Degree", value: employee.degree },
              { icon: <FaTools />, label: "Skills", value: employee.technical_skills },
              { icon: <FaRupeeSign />, label: "Salary", value: `₹${employee.salary}` }
            ].map((item, i) => (
              <div key={i} className="flex items-center text-gray-700">
                <span className="text-[#0E9687] mr-3">{item.icon}</span>
                <span>
                  <strong>{item.label}:</strong> {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Profile Photo */}
        <div className="bg-white p-6 rounded-xl shadow-md flex flex-col items-center justify-center border border-[#6AB8A4]">
          <img
            src={`http://localhost:5000${employee.photo_url}`}
            alt="Employee"
            className="w-64 h-64 object-cover rounded-xl shadow-md border border-gray-300"
          />
          <p className="mt-4 font-medium text-gray-600">Profile Photo</p>
        </div>
      </div>

      {/* Task List */}
      {employeeId && (
        <div className="mt-8">
          <EmployeeTasks employeeId={employeeId} />
        </div>
      )}

      {/* Task Status Update */}
      <div className="mt-6 bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <button
          onClick={() => setShowStatus(!showStatus)}
          className="px-4 py-2 bg-[#0E9687] text-white rounded-lg hover:bg-[#09796d] flex items-center gap-2 transition-all"
        >
          <FaTasks /> {showStatus ? "Hide Status Update" : "Update Task Status"}
        </button>

        {showStatus && (
          <div className="mt-4 space-y-3 border-t pt-4">
            <label className="block text-gray-700 font-medium">
              Select Task Status:
            </label>
            <select
              value={taskStatus}
              onChange={(e) => setTaskStatus(e.target.value)}
              className="w-60 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9687]"
            >
              <option value="">-- Select Status --</option>
              <option value="Not Started">Not Started</option>
              <option value="Working Progress">Working Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <button
              onClick={handleTaskStatusUpdate}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 mt-2 transition-all"
            >
              Save Task Status
            </button>

            {message && (
              <p className="mt-2 font-semibold text-gray-700">{message}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
