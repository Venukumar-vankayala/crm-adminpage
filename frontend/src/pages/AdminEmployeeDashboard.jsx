import React, { useState } from 'react';
import {
  FaIdBadge, FaEnvelope, FaPhone, FaCalendarAlt, FaMapMarkerAlt,
  FaAddressCard, FaGraduationCap, FaTools, FaRupeeSign, FaUserTie
} from 'react-icons/fa';

function AdminEmployeeDashboard({ employee }) {
  const [showStatus, setShowStatus] = useState(false);
  const [taskStatus, setTaskStatus] = useState(''); 

  return (
    <div className="min-h-screen bg-gradient-to-br from-[rgb(143,172,183)] via-[rgb(106,184,164)] to-white p-6">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-xl shadow-md flex justify-between items-center border-l-4 border-[rgb(14,150,135)]">
        <div>
          <h2 className="text-2xl font-bold text-[rgb(14,150,135)]">Welcome, {employee.name}</h2>
          <p className="text-sm text-gray-600 flex items-center gap-2">
            <FaUserTie className="text-[rgb(106,184,164)]" /> {employee.designation}
          </p>
        </div>
        <img
          src={`http://localhost:5000${employee.photo_url}`}
          alt="Employee"
          className="w-20 h-20 object-cover rounded-full border-2 border-[rgb(14,150,135)] shadow"
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Details Card */}
        <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
          <h3 className="text-xl font-semibold text-[rgb(14,150,135)] mb-4">Employee Details</h3>

         <div className="flex items-center text-gray-700">
                     <FaIdBadge className="text-[rgb(14,150,135)] mr-3" />
                     <span><strong>Employee ID:</strong> {employee.employee_id}</span>
                   </div>
         
                   <div className="flex items-center text-gray-700">
                     <FaEnvelope className="text-[rgb(106,184,164)] mr-3" />
                     <span><strong>Email:</strong> {employee.email}</span>
                   </div>
         
                   <div className="flex items-center text-gray-700">
                     <FaPhone className="text-[rgb(143,172,183)] mr-3" />
                     <span><strong>Phone:</strong> {employee.phone_no}</span>
                   </div>
         
                   <div className="flex items-center text-gray-700">
                     <FaCalendarAlt className="text-yellow-500 mr-3" />
                     <span><strong>Joining Date:</strong> {employee.joining_date}</span>
                   </div>
         
                   <div className="flex items-center text-gray-700">
                     <FaMapMarkerAlt className="text-pink-400 mr-3" />
                     <span><strong>Location:</strong> {employee.location}</span>
                   </div>
         
                   <div className="flex items-center text-gray-700">
                     <FaAddressCard className="text-indigo-400 mr-3" />
                     <span><strong>Address:</strong> {employee.address}, {employee.pincode}</span>
                   </div>
         
                   <div className="flex items-center text-gray-700">
                     <FaGraduationCap className="text-emerald-500 mr-3" />
                     <span><strong>Degree:</strong> {employee.degree}</span>
                   </div>
         
                   <div className="flex items-center text-gray-700">
                     <FaTools className="text-orange-400 mr-3" />
                     <span><strong>Skills:</strong> {employee.technical_skills}</span>
                   </div>
         
                   <div className="flex items-center text-gray-700">
                     <FaRupeeSign className="text-red-500 mr-3" />
                     <span><strong>Salary:</strong> ₹{employee.salary}</span>
                   </div>
                 </div>
        {/* Profile Photo Card */}
        <div className="bg-white p-6 rounded-xl shadow-md flex flex-col items-center justify-center">
          <img
            src={`http://localhost:5000${employee.photo_url}`}
            alt="Employee"
            className="w-64 h-64 object-fit rounded-xl shadow-md border border-gray-300"
          />
          <p className="mt-4 font-medium text-gray-600">Profile Photo</p>
        </div>
      </div>
    </div>
  );
}

export default AdminEmployeeDashboard;
