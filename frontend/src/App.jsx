

import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { FaUserShield, FaUsers } from 'react-icons/fa';

import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import DepartmentEmployees from './pages/DepartmentEmployees';
import Contacteddashboard from './pages/Contacteddashboard';
import PosterGenerator from './PosterGenerator';

import EmployeeLogin from './pages/EmployeeLogin';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AdminEmployeeDashboard from './pages/AdminEmployeeDashboard'; // ✅ New

function App() {
  const [admin, setAdmin] = useState(null);
  const [employee, setEmployee] = useState(null);

  // Load sessions on refresh
  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) setAdmin(JSON.parse(storedAdmin));

    const storedEmployee = localStorage.getItem('employee');
    if (storedEmployee) setEmployee(JSON.parse(storedEmployee));

    AOS.init({ duration: 800 });
  }, []);

  const handleSetAdmin = (data) => {
    setAdmin(data);
    localStorage.setItem('admin', JSON.stringify(data));
  };

  const handleSetEmployee = (data) => {
    setEmployee(data);
    localStorage.setItem('employee', JSON.stringify(data));
  };

  // ✅ Landing Page Component
  const LandingPage = () => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[rgb(143,172,183)] via-[rgb(106,184,164)] to-white p-6">
      <div
        className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-xl text-center border border-[rgb(106,184,164)]"
        data-aos="zoom-in"
      >
        {/* Logo & Title */}
        <div className="mb-6">
          <img
            src="/src/images/logo.png"
            alt="Logo"
            className="w-20 h-20 mx-auto mb-3"
          />
          <h1 className="text-3xl font-bold text-[rgb(14,150,135)]">
            Welcome to Tagsol CRM
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            Choose your portal to continue
          </p>
        </div>

        {/* Login Cards */}
        <div className="flex gap-8 justify-center mt-8">
          <Link
            to="/admin-login"
            className="group w-40 flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600 text-white py-6 px-4 rounded-2xl shadow-lg hover:scale-105 transition transform duration-300"
          >
            <FaUserShield size={40} className="mb-2 group-hover:animate-bounce" />
            <span className="font-semibold">Admin Login</span>
          </Link>

          <Link
            to="/employee-login"
            className="group w-40 flex flex-col items-center justify-center bg-gradient-to-br from-green-500 to-green-600 text-white py-6 px-4 rounded-2xl shadow-lg hover:scale-105 transition transform duration-300"
          >
            <FaUsers size={40} className="mb-2 group-hover:animate-bounce" />
            <span className="font-semibold">Employee Login</span>
          </Link>
        </div>

        <p className="text-gray-400 text-xs mt-8">
          © 2025 Tagsol Nova LLP | CRM Portal
        </p>
      </div>
    </div>
  );

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* ------------------- ADMIN ROUTES ------------------- */}
        <Route
          path="/admin-login"
          element={<AdminLogin setAdmin={handleSetAdmin} />}
        />
        <Route
          path="/admin"
          element={
            admin ? (
              <AdminDashboard admin={admin} />
            ) : (
              <div className="text-center mt-10 text-red-500">
                Unauthorized. Please login.
              </div>
            )
          }
        />
        <Route path="/department/:name" element={<DepartmentEmployees />} />

        {/* ✅ Admin Employee Dashboard */}
        <Route
          path="/admin/employee-dashboard"
          element={
            admin ? (
              <AdminEmployeeDashboard admin={admin} />
            ) : (
              <div className="text-center mt-10 text-red-500">
                Unauthorized. Please login as Admin.
              </div>
            )
          }
        />

        {/* ------------------- EMPLOYEE ROUTES ------------------- */}
        <Route
          path="/employee-login"
          element={<EmployeeLogin setEmployee={handleSetEmployee} />}
        />
        <Route
          path="/employee/dashboard"
          element={
            employee ? (
              <EmployeeDashboard employee={employee} />
            ) : (
              <EmployeeLogin setEmployee={handleSetEmployee} />
            )
          }
        />

        {/* ------------------- OTHER ROUTES ------------------- */}
        <Route path="/marketing" element={<Contacteddashboard />} />
        <Route path="/poster" element={<PosterGenerator />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
