// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import { useParams, useNavigate } from 'react-router-dom';
// import AOS from 'aos';
// import 'aos/dist/aos.css';
// import AdminEmployeeDashboard from './AdminEmployeeDashboard';

// export default function DepartmentEmployees() {
//   const { name } = useParams();
//   const navigate = useNavigate();
//   const [employees, setEmployees] = useState([]);
//   const [selectedEmployee, setSelectedEmployee] = useState(null);

//   useEffect(() => {
//     AOS.init({ duration: 800 });
//   }, []);

//   useEffect(() => {
//     axios.get(`http://localhost:5000/api/employees/department/${name}`)
//       .then(res => setEmployees(res.data))
//       .catch(err => console.error(err));
//   }, [name]);

//   if (selectedEmployee) {
//     return (
//       <div className="p-6 bg-gradient-to-br from-[rgb(143,172,183)] to-white min-h-screen">
//         <button
//           onClick={() => setSelectedEmployee(null)}
//           className="mb-4 px-4 py-2 bg-[rgb(14,150,135)] text-white rounded hover:bg-[rgb(12,130,120)] transition"
//         >
//           ← Back to Employee List
//         </button>
//         <AdminEmployeeDashboard employee={selectedEmployee} />
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen p-8 bg-gradient-to-br from-[rgb(143,172,183)] via-[rgb(106,184,164)] to-white">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl font-bold text-[rgb(14,150,135)]">
//           Employees in {name.toUpperCase()}
//         </h1>
//         <button
//           onClick={() => navigate(-1)}
//           className="bg-[rgb(14,150,135)] text-white px-4 py-2 rounded hover:bg-[rgb(12,130,120)] transition"
//         >
//           ← Back
//         </button>
//       </div>

//       <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-[rgb(106,184,164)]">
//         <table className="w-full text-sm text-center">
//           <thead className="bg-[rgb(106,184,164)] text-white">
//             <tr>
//               <th className="p-3">Photo</th>
//               <th className="p-3">Name</th>
//               <th className="p-3">Designation</th>
//               <th className="p-3">Email</th>
//               <th className="p-3">Phone</th>
//             </tr>
//           </thead>
//           <tbody>
//             {employees.length === 0 ? (
//               <tr>
//                 <td colSpan="5" className="py-6 text-gray-500">No employees found.</td>
//               </tr>
//             ) : (
//               employees.map(emp => (
//                 <tr
//                   key={emp.employee_id}
//                   className="border-t hover:bg-[rgb(143,172,183)] transition cursor-pointer text-gray-800"
//                   onClick={() => setSelectedEmployee(emp)}
//                 >
//                   <td>
//                     <img
//                       src={`http://localhost:5000${emp.photo_url}`}
//                       alt="emp"
//                       className="w-10 h-10 rounded-full mx-auto border border-[rgb(106,184,164)]"
//                     />
//                   </td>
//                   <td>{emp.name}</td>
//                   <td>{emp.designation}</td>
//                   <td>{emp.email}</td>
//                   <td>{emp.phone_no}</td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import AdminEmployeeDashboard from './AdminEmployeeDashboard'; // ✅

export default function DepartmentEmployees() {
  const { name } = useParams();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  useEffect(() => {
    AOS.init({ duration: 800 });
  }, []);

  // Fetch employees by department
  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/employees/department/${name}`)
      .then(res => setEmployees(res.data))
      .catch(err => console.error(err));
  }, [name]);

  // ✅ If employee is selected → show AdminEmployeeDashboard
  if (selectedEmployee) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-6">
        <button
          onClick={() => setSelectedEmployee(null)}
          className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          ← Back to Employee List
        </button>
        <AdminEmployeeDashboard employee={selectedEmployee} /> {/* ✅ */}
      </div>
    );
  }

  // ✅ Employee Table View
  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-[rgb(143,172,183)] via-[rgb(106,184,164)] to-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[rgb(14,150,135)]">
          Employees in {name.toUpperCase()}
        </h1>
        <button
          onClick={() => navigate(-1)}
          className="bg-[rgb(14,150,135)] text-white px-4 py-2 rounded hover:bg-[rgb(12,130,120)] transition"
        >
          ← Back
        </button>
      </div>

      <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-[rgb(106,184,164)]">
        <table className="w-full text-sm text-center">
          <thead className="bg-[rgb(106,184,164)] text-white">
            <tr>
              <th className="p-3">Photo</th>
              <th className="p-3">Name</th>
              <th className="p-3">Designation</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-6 text-gray-500">
                  No employees found.
                </td>
              </tr>
            ) : (
              employees.map(emp => (
                <tr
                  key={emp.employee_id}
                  className="border-t hover:bg-[rgb(143,172,183)] transition cursor-pointer text-gray-800"
                  onClick={() => setSelectedEmployee(emp)} // ✅ click to show AdminEmployeeDashboard
                >
                  <td>
                    <img
                      src={`http://localhost:5000${emp.photo_url}`}
                      alt="emp"
                      className="w-10 h-10 rounded-full mx-auto border border-[rgb(106,184,164)]"
                    />
                  </td>
                  <td>{emp.name}</td>
                  <td>{emp.designation}</td>
                  <td>{emp.email}</td>
                  <td>{emp.phone_no}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

