

import React, { useEffect, useState } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { FaTasks, FaUserPlus, FaTimes } from 'react-icons/fa';

export default function AdminAssignTasks({ admin }) {
  const [showAssignFlow, setShowAssignFlow] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(''); // department filter

  const [selectedEmp, setSelectedEmp] = useState(null);

  const [form, setForm] = useState({
    task_title: '',
    task_description: '',
    task_date: '', 
    deadline_date: '',
    task_time: '', 
  });

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    AOS.init({ duration: 600 });
  }, []);

  const loadEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const res = await fetch('http://localhost:5000/api/employees');
      const data = await res.json();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load employees:', err);
      setEmployees([]);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const handleOpenAssign = async () => {
    setShowAssignFlow(true);
    await loadEmployees();
  };

  const openFormFor = (emp) => {
    setSelectedEmp(emp);
    setForm({
      task_title: '',
      task_description: '',
      task_date: '',
      deadline_date: '',
      task_time: '',
    });
    // Reset time picker state handled below in useEffect
  };

  const closeForm = () => {
    setSelectedEmp(null);
    setForm({
      task_title: '',
      task_description: '',
      task_date: '',
      deadline_date: '',
      task_time: '',
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submitTask = async () => {
    if (!selectedEmp) return alert('No employee selected');
    if (!form.task_title) return alert('Task title required');
    if (!form.task_date) return alert('Task given date required');
    if (!form.deadline_date) return alert('Deadline date required');
    if (!form.task_time) return alert('Task time required');

    // You can add date validation here if needed

    const payload = {
      employee_id: selectedEmp.employee_id,
      employee_name: selectedEmp.name,
      task_title: form.task_title,
      task_description: form.task_description,
      task_date: form.task_date,
      deadline_date: form.deadline_date,
      task_time: form.task_time,
      assigned_by: admin?.name || 'Admin',
    };

    try {
      setSubmitting(true);
      const res = await fetch('http://localhost:5000/api/tasks/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
       const data = await res.json();
    if (data.success) {
      alert('✅ Task assigned successfully');

      // Update local employee task_status
      setEmployees((prevEmployees) =>
        prevEmployees.map((emp) =>
          emp.employee_id === selectedEmp.employee_id
            ? { ...emp, task_status: 'Assigned' }
            : emp
        )
      );

      closeForm();
    } else {
      alert('❌ ' + (data.error || 'Failed to assign task'));
    }
  } catch (err) {
    console.error('Error assigning task:', err);
    alert('❌ Error assigning task');
  } finally {
    setSubmitting(false);
  }
};

  // Filter employees based on selected department
  const filteredEmployees = selectedDepartment
    ? employees.filter(
        (emp) => emp.department.toLowerCase() === selectedDepartment.toLowerCase()
      )
    : employees;

  // Helper to format today's date as yyyy-mm-dd
  function formatDateToYYYYMMDD(date) {
    return date.toISOString().split('T')[0];
  }
  const todayStr = formatDateToYYYYMMDD(new Date());

  // Time picker states (12-hour format)
  const [hour, setHour] = useState('12'); // 1-12
  const [minute, setMinute] = useState('00'); // 00,05,...55
  const [ampm, setAmpm] = useState('AM');

  // Initialize time picker state when form.task_time changes
  useEffect(() => {
    if (form.task_time) {
      let [h, m] = form.task_time.split(':');
      h = parseInt(h, 10);
      const isPM = h >= 12;
      const hour12 = h % 12 === 0 ? 12 : h % 12;
      setHour(hour12.toString());
      setMinute(m);
      setAmpm(isPM ? 'PM' : 'AM');
    } else {
      setHour('12');
      setMinute('00');
      setAmpm('AM');
    }
  }, [form.task_time]);

  // Update form.task_time in 24h format whenever hour, minute or ampm changes
  useEffect(() => {
    if (hour && minute && ampm) {
      let h24 = parseInt(hour, 10);
      if (ampm === 'PM' && h24 !== 12) h24 += 12;
      if (ampm === 'AM' && h24 === 12) h24 = 0;
      const hStr = h24.toString().padStart(2, '0');
      const timeStr = `${hStr}:${minute}`;
      setForm((prev) => ({ ...prev, task_time: timeStr }));
    }
  }, [hour, minute, ampm]);

  const hourOptions = [];
  for (let i = 1; i <= 12; i++) hourOptions.push(i.toString());
  const minuteOptions = [];
  for (let i = 0; i < 60; i += 5) minuteOptions.push(i.toString().padStart(2, '0'));

  return (
    <div
      className="bg-white p-6 rounded-xl shadow-lg border border-gray-200"
      data-aos="fade-up"
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-[rgb(14,150,135)] flex items-center gap-2">
          <FaTasks /> Assign Task
        </h2>

        {!showAssignFlow ? (
          <button
            onClick={handleOpenAssign}
            className="bg-[rgb(14,150,135)] hover:bg-[rgb(10,120,110)] px-4 py-2 rounded-lg text-white flex items-center gap-2 transition"
          >
            <FaUserPlus /> Assign Task
          </button>
        ) : (
          <div className="flex gap-2">
            {['Development Team', 'Marketing Team', 'intern Team'].map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDepartment(dept)}
                className={`px-4 py-2 rounded-lg font-semibold transition
                  ${
                    selectedDepartment === dept
                      ? 'bg-[rgb(14,150,135)] text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
              >
                {dept}
              </button>
            ))}
            {selectedDepartment && (
              <button
                onClick={() => setSelectedDepartment('')}
                className="px-4 py-2 rounded-lg font-semibold bg-red-500 text-white hover:bg-red-600 transition"
                title="Clear Filter"
              >
                Clear Filter
              </button>
            )}
          </div>
        )}
      </div>

      {showAssignFlow && (
        <>
          {/* Employee Table */}
          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full border-collapse">
              <thead className="bg-[rgb(14,150,135)] text-white">
                <tr>
                  <th className="p-3 text-left">ID</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Department</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {loadingEmployees ? (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-gray-500">
                      Loading employees...
                    </td>
                  </tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-gray-500">
                      No employees found
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => {
                    const isAssigned =
                      emp.task_status && emp.task_status !== 'Not Started';
                    return (
                      <tr
                        key={emp.employee_id}
                        className="border-b hover:bg-gray-50 transition"
                      >
                        <td className="p-3">{emp.employee_id}</td>
                        <td className="p-3">{emp.name}</td>
                        <td className="p-3">{emp.department}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-1 rounded text-sm font-semibold ${
                              isAssigned
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {emp.task_status || 'No Task'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => openFormFor(emp)}
                            disabled={isAssigned}
                            className={`px-3 py-1 rounded text-white transition ${
                              isAssigned
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-[rgb(14,150,135)] hover:bg-[rgb(10,120,110)]'
                            }`}
                          >
                            {isAssigned ? 'Assigned' : 'Assign'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Task Form */}
          {selectedEmp && (
            <div
              className="mt-6 p-5 border rounded-xl bg-gray-50 shadow-sm"
              data-aos="fade-left"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-[rgb(14,150,135)]">
                  Assigning to: {selectedEmp.name} (ID: {selectedEmp.employee_id})
                </h3>
                <button
                  onClick={closeForm}
                  className="text-red-500 hover:text-red-700"
                >
                  <FaTimes size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <input
                  name="task_title"
                  value={form.task_title}
                  onChange={handleChange}
                  placeholder="Task Title"
                  className="p-3 border rounded-lg"
                />
                <textarea
                  name="task_description"
                  value={form.task_description}
                  onChange={handleChange}
                  placeholder="Task Description"
                  className="p-3 border rounded-lg h-24"
                />

                <label className="font-semibold">
                  Task Given Date 
                </label>
                <input
                  name="task_date"
                  type="date"
                  value={form.task_date}
                  min={todayStr}
                  onChange={handleChange}
                  className="p-3 border rounded-lg"
                />

                <label className="font-semibold">Deadline Date </label>
                <input
                  name="deadline_date"
                  type="date"
                  value={form.deadline_date}
                  min={todayStr} // You can set to tomorrow if needed
                  onChange={handleChange}
                  className="p-3 border rounded-lg"
                />

                <label className="font-semibold"> Time </label>
                <div className="flex gap-2 items-center">
                  <select
                    value={hour}
                    onChange={(e) => setHour(e.target.value)}
                    className="p-2 border rounded-lg"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                      <option key={h} value={h.toString()}>
                        {h}
                      </option>
                    ))}
                  </select>
                  <span>:</span>
                  <select
                    value={minute}
                    onChange={(e) => setMinute(e.target.value)}
                    className="p-2 border rounded-lg"
                  >
                    {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => {
                      const mStr = m.toString().padStart(2, '0');
                      return (
                        <option key={mStr} value={mStr}>
                          {mStr}
                        </option>
                      );
                    })}
                  </select>
                  <select
                    value={ampm}
                    onChange={(e) => setAmpm(e.target.value)}
                    className="p-2 border rounded-lg"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>

                <div className="flex gap-3 mt-2">
                  <button
                    onClick={submitTask}
                    disabled={submitting}
                    className="flex-1 py-3 rounded-lg bg-[rgb(14,150,135)] text-white hover:bg-[rgb(10,120,110)] transition"
                  >
                    {submitting ? 'Saving...' : 'Save Task'}
                  </button>
                  <button
                    onClick={closeForm}
                    className="flex-1 py-3 rounded-lg bg-gray-200 hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
