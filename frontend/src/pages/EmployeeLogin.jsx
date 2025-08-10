import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUserAlt, FaLock } from 'react-icons/fa';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useNavigate, Link } from 'react-router-dom';

export default function EmployeeLogin({ setEmployee }) {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showChange, setShowChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    AOS.init({ duration: 800 });
  }, []);

  // ✅ Employee Login
  const handleLogin = async () => {
    if (!employeeId || !password) {
      setError("Please enter Employee ID and password");
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/employee/login', {
        employee_id: employeeId, // ✅ correct key
        password,
      });

      setEmployee(res.data);
localStorage.setItem('employee', JSON.stringify(res.data));
localStorage.setItem('employeeId', res.data.employee_id); // ✅ add this
navigate('/employee/dashboard');  
    } catch (err) {
      setError('Invalid Employee ID or Password!');
    }
  };

  // ✅ Employee Password Reset
  const handleResetPassword = async () => {
    if (!employeeId || !newPassword || !confirmPassword) {
      setError("Please fill all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match");
      return;
    }

    try {
      const res = await axios.put('http://localhost:5000/api/employee/reset-password', {
        employee_id: employeeId, // ✅ correct key
        newPassword,
      });

      setSuccessMsg(res.data.message || 'Password updated successfully!');
      setError('');
      setShowChange(false);
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError('Failed to reset password! Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-r from-[rgb(143,172,183)] via-[rgb(106,184,164)] to-white p-6">
      
      {/* ✅ Top Navigation Back Button */}
      <div className="flex justify-end mb-4" data-aos="fade-down">
        <Link
          to="/"
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold px-4 py-2 rounded-lg transition"
        >
          ⬅ Back to Home
        </Link>
      </div>

      {/* ✅ Main Card */}
      <div className="flex flex-1 items-center justify-center">
        <div
          className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-[rgb(106,184,164)]"
          data-aos="zoom-in"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <img src="/src/images/logo.png" alt="Logo" className="w-16 h-16 mx-auto mb-2" />
            <h1 className="text-2xl font-bold text-[rgb(14,150,135)]">Tagsol Nova Llp</h1>
            <p className="text-sm mt-2 text-[rgb(14,150,135)]">CRM Employee Login</p>
          </div>

          {/* Title */}
          <div className="flex flex-col items-center mb-6">
            <FaUserAlt size={36} className="text-[rgb(14,150,135)] mb-2" />
            <h2 className="text-xl font-semibold text-gray-800">Welcome, Employee</h2>
            <p className="text-sm text-gray-500">
              {showChange ? 'Change your password' : 'Sign in to your dashboard'}
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="bg-red-100 text-red-700 text-sm px-4 py-2 rounded mb-4 text-center border border-red-200">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="bg-green-100 text-green-700 text-sm px-4 py-2 rounded mb-4 text-center border border-green-200">
              {successMsg}
            </div>
          )}

          {/* Input Fields */}
          <div className="space-y-4">
            {/* Employee ID */}
            <div className="relative">
              <FaUserAlt className="absolute left-3 top-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-[rgb(143,172,183)] rounded-md focus:outline-none focus:ring-2 focus:ring-[rgb(14,150,135)] transition"
              />
            </div>

            {/* Password */}
            {!showChange && (
              <div className="relative">
                <FaLock className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-[rgb(143,172,183)] rounded-md focus:outline-none focus:ring-2 focus:ring-[rgb(14,150,135)] transition"
                />
              </div>
            )}

            {/* Change Password Fields */}
            {showChange && (
              <>
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-[rgb(143,172,183)] rounded-md focus:outline-none focus:ring-2 focus:ring-[rgb(14,150,135)] transition"
                />
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-[rgb(143,172,183)] rounded-md focus:outline-none focus:ring-2 focus:ring-[rgb(14,150,135)] transition"
                />
                <button
                  onClick={handleResetPassword}
                  className="w-full mt-2 bg-[rgb(14,150,135)] hover:bg-teal-700 text-white font-semibold py-2 rounded-lg transition"
                >
                  Update Password
                </button>
                <p
                  className="mt-3 text-sm text-center text-[rgb(14,150,135)] hover:underline cursor-pointer"
                  onClick={() => {
                    setShowChange(false);
                    setError('');
                    setSuccessMsg('');
                    setPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  }}
                >
                  ← Back to Login
                </p>
              </>
            )}
          </div>

          {/* Login & Change Password */}
          {!showChange && (
            <>
              <button
                onClick={handleLogin}
                className="mt-6 w-full bg-[rgb(14,150,135)] hover:bg-teal-700 text-white font-semibold py-2 rounded-lg transition duration-300"
              >
                Sign In
              </button>
              <p
                className="mt-4 text-sm text-center text-[rgb(14,150,135)] hover:underline cursor-pointer"
                onClick={() => setShowChange(true)}
              >
                Forgot / Change Password?
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
