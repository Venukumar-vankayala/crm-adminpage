

import React, { useState } from 'react';
import axios from 'axios';
import { FaUserAlt, FaLock } from 'react-icons/fa';
import { AiFillEye, AiFillEyeInvisible } from 'react-icons/ai';
import { useNavigate } from 'react-router-dom';

function Login({ setEmployee }) {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/login', {
        employee_id: employeeId,
        password,
      });
      setEmployee(res.data);
      setError('');
      navigate('/dashboard'); // ✅ redirect to dashboard after login
    } catch (err) {
      setError('Invalid Employee ID or Password!');
    }
  };

  const handleResetPassword = async () => {
    if (!employeeId || !newPassword || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    try {
      await axios.put('http://localhost:5000/api/reset-password', {
        employee_id: employeeId,
        newPassword,
      });
      alert('Password updated successfully!');
      setShowResetForm(false);
      setEmployeeId('');
      setNewPassword('');
      setConfirmPassword('');
      setError('');
    } catch (err) {
      setError('Failed to reset password!');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-emerald-300 via-sky-200 to-indigo-300 px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <img src="/src/images/logo.png" alt="Logo" className="mx-auto w-16 h-16" />
        <h1 className="text-3xl font-bold text-gray-800 mt-2">
          Tagsol Nova Codeneuro Pvt. Llp.
        </h1>
        <p className="text-blue-700 mt-1 font-semibold">🚀 CRM Login</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-white backdrop-blur-md shadow-xl rounded-2xl p-8 border border-white/20">
        <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
          {showResetForm ? 'Reset Password' : 'Employee Login'}
        </h2>

        {error && (
          <div className="mb-4 text-red-600 bg-red-100 p-3 rounded text-sm text-center">
            {error}
          </div>
        )}

        {/* Admin/Employee ID Field */}
        <div className="mb-4 relative">
          <FaUserAlt className="absolute top-3 left-3 text-gray-400" />
          <input
            type="text"
            placeholder="Employee ID"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {!showResetForm ? (
          <>
            {/* Password */}
            <div className="mb-4 relative">
              <FaLock className="absolute top-3 left-3 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <div
                className="absolute top-3 right-3 text-gray-500 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <AiFillEyeInvisible /> : <AiFillEye />}
              </div>
            </div>

            <button
              onClick={handleLogin}
              className="w-full bg-emerald-500 text-white py-3 rounded-lg hover:bg-emerald-700 transition"
            >
              Login
            </button>

            <p
              className="text-sm text-blue-700 mt-4 text-right cursor-pointer hover:underline"
              onClick={() => setShowResetForm(true)}
            >
              Forgot / Change Password?
            </p>
          </>
        ) : (
          <>
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full mb-4 py-3 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              type="password"
              placeholder="Re-enter New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full mb-6 py-3 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            <button
              onClick={handleResetPassword}
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition"
            >
              Update Password
            </button>

            <p
              className="text-sm text-blue-700 mt-4 text-center cursor-pointer hover:underline"
              onClick={() => {
                setShowResetForm(false);
                setError('');
              }}
            >
              Back to Login
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default Login;
