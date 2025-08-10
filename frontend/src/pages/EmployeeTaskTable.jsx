import { useEffect, useState } from 'react';
import { FaTasks } from 'react-icons/fa';

export default function EmployeeTaskTable({ team }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  setLoading(true);
  fetch(`/api/employee-tasks?team=${team}`)
    .then(res => {
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    })
    .then(data => {
      setEmployees(data || []);
      setLoading(false);
    })
    .catch(err => {
      console.error('Fetch error:', err);
      setEmployees([]);
      setLoading(false);
    });
}, [team]);



  return (
    <div className="bg-white p-6 rounded-xl shadow border border-[rgb(106,184,164)]">
      <h2 className="text-xl font-bold text-[rgb(14,150,135)] flex items-center gap-2 mb-4">
        <FaTasks /> {team} Task Status
      </h2>
      
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-center border border-gray-200">
            <thead className="bg-[rgb(14,150,135)] text-white">
              <tr>
                <th className="p-2 border">Employee ID</th>
                <th className="p-2 border">Name</th>
                <th className="p-2 border">Designation</th>
                <th className="p-2 border">Task Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.length > 0 ? (
                employees.map(emp => (
                  <tr key={emp.employee_id} className="border hover:bg-gray-50">
                    <td className="p-2 border">{emp.employee_id}</td>
                    <td className="p-2 border">{emp.name}</td>
                    <td className="p-2 border">{emp.designation}</td>
                    <td className={`p-2 border font-medium ${
                      emp.task_status === 'Completed'
                        ? 'text-green-600'
                        : emp.task_status === 'Working Progress'
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`}>
                      {emp.task_status || 'Not Started'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="4" className="p-4 text-gray-500">No tasks found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


