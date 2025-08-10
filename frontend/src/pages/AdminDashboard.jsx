

import React, { useEffect, useState } from 'react';

import AOS from 'aos';
import 'aos/dist/aos.css';
import {
  FaCode,
  FaBullhorn,
  FaUserGraduate,
  FaUsers,
  FaTasks,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import AdminAssignTasks from './AdminAssignTasks';

const getInitialMeetingDetails = () => ({
  title: '',
  date: '',
  hour: '',
  minute: '',
  ampm: '',
  duration: '',
  meetLink: ''
});

export default function AdminDashboard({ admin }) {
  const navigate = useNavigate();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [meetingDetails, setMeetingDetails] = useState(getInitialMeetingDetails());
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);


const [showTeamButtons, setShowTeamButtons] = useState(false);
const [activeTeam, setActiveTeam] = useState('');
  

  useEffect(() => {
    AOS.init({ duration: 800 });
    fetchEmployees();
    const interval = setInterval(fetchEmployees, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/employees-tasks');
      const data = await res.json();
      setEmployees(data || []);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
    }
  };

  const fetchDepartmentData = async (dept) => {
  try {
    const res = await fetch(`http://localhost:5000/api/employees/department/${encodeURIComponent(dept)}`);
    const data = await res.json();
    setEmployees(Array.isArray(data) ? data : []);
    setActiveTeam(dept);
  } catch (err) {
    console.error('Error fetching department employees:', err);
    setEmployees([]);
  }
};




  const departmentCards = [
    { name: "development team",
      label: "DEVELOPMENT TEAM", icon: <FaCode size={32} />, bg: "/src/images/development.webp", description: "Builds and maintains core applications." },
    { name: "marketing team",
      label: "MARKETING TEAM", icon: <FaBullhorn size={32} />, bg: "/src/images/marketing.jpg", description: "Manages brand, social media and outreach." },
    {  name: "intern team",
      label: "INTERNS", icon: <FaUserGraduate size={32} />, bg: "/src/images/internship.jpg", description: "Fresh minds contributing & learning new skills." },
  ];

  // ✅ No need to normalize frontend; backend handles mapping
  const handleDepartmentClick = (depName) => {
    navigate(`/department/${encodeURIComponent(depName)}`);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setMeetingDetails(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    let newErrors = {};
    const { title, date, hour, minute, ampm, meetLink } = meetingDetails;

    if (!title) newErrors.title = "Title is required";
    if (!date) newErrors.date = "Select a date";
    if (!hour) newErrors.hour = "Hour required";
    if (!minute) newErrors.minute = "Minute required";
    if (!ampm) newErrors.ampm = "Select AM/PM";
    if (!meetLink) newErrors.meetLink = "Meeting link required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const sendInvite = async () => {
    if (!selectedTeam) {
      alert('⚠ Please select a team first');
      return;
    }
    if (!validateForm()) return;

    try {
      const statusRes = await fetch('http://localhost:5000/api/whatsapp-status');
      const statusData = await statusRes.json();
      if (!statusData.ready) {
        alert('❌ WhatsApp is not ready. Please scan the QR code in the backend terminal.');
        return;
      }
    } catch (err) {
      alert('❌ Failed to check WhatsApp status.');
      return;
    }

    const { title, date, hour, minute, ampm, duration, meetLink } = meetingDetails;
    const formattedTime = `${hour}:${minute} ${ampm}`;

    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/send-meeting-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team: selectedTeam,
          title,
          date,
          time: formattedTime,
          duration,
          meetLink
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert(`✅ Meeting invitations sent to ${data.sent || data.details?.length || 0} employees!`);
        closeModal();
      } else {
        alert('❌ Error: ' + (data.error || 'Failed to send'));
      }
    } catch (err) {
      alert('❌ Error sending invite: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowInviteModal(false);
    setSelectedTeam('');
    setMeetingDetails(getInitialMeetingDetails());
    setErrors({});
  };

  const handleBack = () => {
    setSelectedTeam('');
    setMeetingDetails(getInitialMeetingDetails());
    setErrors({});
  };

  return (
    <div className="p-6 bg-gradient-to-br from-[rgb(143,172,183)] via-[rgb(106,184,164)] to-white min-h-screen font-sans">

      {/* Admin Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow mb-10" data-aos="fade-down">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(14,150,135)]">Welcome, {admin?.name}</h1>
          <p className="text-sm text-gray-700">{admin?.role}</p>
        </div>
        <img src={`http://localhost:5000${admin?.photo_url}`} alt="Admin"
          className="w-16 h-16 rounded-full border-2 border-[rgb(14,150,135)] shadow" />
      </div>

      {/* 1. Department Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-10" data-aos="zoom-in">
        {departmentCards.map(dep => (
          <div key={dep.name} onClick={() => handleDepartmentClick(dep.name)}
            className="relative group overflow-hidden rounded-2xl h-80 shadow-xl cursor-pointer">
            <img src={dep.bg} alt={dep.label}
              className="absolute inset-0 w-full h-full object-cover scale-100 group-hover:scale-110 transition-transform duration-500" />
            <div className="absolute inset-0 bg-black/50 transition duration-300"></div>
            <div className="relative z-10 p-6 flex flex-col items-center justify-center text-white h-full text-center space-y-4">
              <div className="text-[rgb(106,184,164)]">{dep.icon}</div>
              <h3 className="text-2xl font-extrabold">{dep.label}</h3>
              <p className="text-sm text-gray-100 font-medium">{dep.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Customer Reached Out */}
      <div onClick={() => navigate('/marketing')}
        className="w-full sm:w-[450px] bg-white border-l-4 border-[rgb(14,150,135)] shadow hover:shadow-xl p-6 rounded-xl cursor-pointer transition-all duration-300 flex items-center gap-4 mb-10"
        data-aos="fade-right">
        <div className="bg-[rgb(14,150,135)] text-white p-4 rounded-xl shadow-md"><FaUsers size={30} /></div>
        <div className="flex flex-col">
          <h3 className="text-lg font-bold text-[rgb(14,150,135)]">Customers Reached Out</h3>
          <p className="text-sm text-gray-700 mt-1">View inquiries, assign demos, and track response status.</p>
        </div>
      </div>

      {/* Meeting Invite Button */}
      <button
        onClick={() => setShowInviteModal(true)}
        className="relative inline-flex items-center justify-center px-8 py-3 overflow-hidden font-semibold text-white transition-all duration-300 rounded-xl shadow-md group bg-white   border-l-4 border-[rgb(14,150,135)]  mb-10"
      >
        <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-white rounded-full group-hover:w-56 group-hover:h-56 opacity-10"></span>
        <span className="relative flex items-center  text-[rgb(14,150,135)] gap-2">📅 Meeting Invitation</span>
      </button>

     

     {/* Employee Task Status Table */}
     {/* <div className="bg-white p-6 rounded-xl shadow mb-10 border border-[rgb(106,184,164)]" data-aos="fade-up"> */}
  {/* <h2 className="text-xl font-bold text-[rgb(14,150,135)] flex items-center gap-2 mb-4">
    <FaTasks /> Employee Task Status
  </h2> */}

  {/* Main Button */}
  {/* <button
    onClick={() => setShowTeamButtons(!showTeamButtons)}
    className="bg-[rgb(14,150,135)] text-white px-4 py-2 rounded mb-4 hover:bg-[rgb(10,120,110)] transition"
  >
    {showTeamButtons ? 'Hide Teams' : 'Show Teams'}
  </button> */}

  {/* Team Buttons */}
  {/* {showTeamButtons && (
    <div className="flex gap-4 mb-6">
      <button onClick={() => fetchDepartmentData('Development Team')} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
        Development Team
      </button>
      <button onClick={() => fetchDepartmentData('Marketing Team')} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
        Digital Marketing Team
      </button>
      <button onClick={() => fetchDepartmentData('Intern Team')} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
        Intern Team
      </button>
    </div>
  )} */}

  {/* Employee Table */}
 
{/* </div> */}
  <AdminAssignTasks/>


      {/* Meeting Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-[420px] relative animate-[fadeIn_0.3s_ease] overflow-hidden">

             <button
        onClick={() => setShowInviteModal(false)}
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 text-2xl font-bold"
        aria-label="Close Modal"
        title="Close"
      >
        &times;
      </button>

            <div className="bg-gradient-to-r from-[rgb(14,150,135)] to-[rgb(106,184,164)] p-5 text-center">
              <h2 className="text-xl font-bold text-white flex items-center justify-center gap-2">
                📅 {selectedTeam ? 'Meeting Details' : 'Select Department'}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              {!selectedTeam ? (
                <div className="flex flex-col gap-3">
                  <button onClick={() => setSelectedTeam('development')} className="py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium shadow-md">💻 Development Team</button>
                  <button onClick={() => setSelectedTeam('marketing')} className="py-3 rounded-lg bg-green-500 hover:bg-green-600 text-white font-medium shadow-md">📢 Marketing Team</button>
                  <button onClick={() => setSelectedTeam('interns')} className="py-3 rounded-lg bg-purple-500 hover:bg-purple-600 text-white font-medium shadow-md">🎓 Interns Team</button>
                </div>
              ) : (
                <>
                  <div>
                    <input type="text" name="title" placeholder="Meeting Title"
                      value={meetingDetails.title} onChange={handleInputChange}
                      className={`border p-3 rounded-lg w-full ${errors.title ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-[rgb(14,150,135)]`} />
                    {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                  </div>

                  <div>
                    <input type="date" name="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={meetingDetails.date} onChange={handleInputChange}
                      className={`border p-3 rounded-lg w-full ${errors.date ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-[rgb(14,150,135)]`} />
                    {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
                  </div>

                  <div className="flex gap-2">
                    <select name="hour" value={meetingDetails.hour} onChange={handleInputChange}
                      className={`border p-3 rounded-lg flex-1 ${errors.hour ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-[rgb(14,150,135)]`}>
                      <option value="">Hour</option>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                    <select name="minute" value={meetingDetails.minute} onChange={handleInputChange}
                      className={`border p-3 rounded-lg flex-1 ${errors.minute ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-[rgb(14,150,135)]`}>
                      <option value="">Minute</option>
                      {['00', '15', '30', '45'].map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <select name="ampm" value={meetingDetails.ampm} onChange={handleInputChange}
                      className={`border p-3 rounded-lg flex-1 ${errors.ampm ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-[rgb(14,150,135)]`}>
                      <option value="">AM/PM</option>
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>

                  <div>
                    <input type="text" name="duration" placeholder="Duration (e.g. 1 hour)"
                      value={meetingDetails.duration} onChange={handleInputChange}
                      className="border p-3 rounded-lg w-full border-gray-300 focus:ring-2 focus:ring-[rgb(14,150,135)]" />
                  </div>

                  <div>
                    <input type="text" name="meetLink" placeholder="Meeting Link"
                      value={meetingDetails.meetLink} onChange={handleInputChange}
                      className={`border p-3 rounded-lg w-full ${errors.meetLink ? 'border-red-500' : 'border-gray-300'} focus:ring-2 focus:ring-[rgb(14,150,135)]`} />
                    {errors.meetLink && <p className="text-red-500 text-sm mt-1">{errors.meetLink}</p>}
                  </div>

                  <div className="flex justify-between gap-3 mt-4">
                    <button onClick={handleBack}
                      className="flex-1 py-3 rounded-lg bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium shadow-md">
                      ⬅ Back
                    </button>
                    <button onClick={sendInvite} disabled={loading}
                      className="flex-1 py-3 rounded-lg bg-[rgb(14,150,135)] hover:bg-[rgb(10,120,110)] text-white font-medium shadow-md disabled:opacity-50">
                      {loading ? 'Sending...' : 'Send Invite'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

