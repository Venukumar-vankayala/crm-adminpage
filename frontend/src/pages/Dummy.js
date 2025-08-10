import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaUser, FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaRegStickyNote } from 'react-icons/fa';

export default function Contacteddashboard() {
  const [customers, setCustomers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [reportMode, setReportMode] = useState(false);
  const [reportType, setReportType] = useState('');

  // Fetch customers
  useEffect(() => {
    axios.get('http://localhost:5000/api/customers')
      .then(res => {
        const withDefaults = res.data.map(c => ({
          ...c,
          contacted: c.contacted || 'No',
          demo_waiting: c.demo_waiting || 'No',
          final_status: c.final_status || ''
        }));
        setCustomers(withDefaults);
      })
      .catch(err => console.error(err));
  }, []);

  // Update toggles (Contacted, Demo Waiting, Final Status)
 const handleToggle = async (id, field, value) => {
  const updatedCustomers = customers.map(c => {
    if (c.id === id) {
      let updated = { ...c, [field]: value };

      // 🔹 Update status based on contacted & demo_waiting
      if (updated.contacted === 'Yes' && updated.demo_waiting === 'Yes') {
        updated.status = 'Completed';
      } else if (updated.contacted === 'Yes') {
        updated.status = 'Working Progress';
      } else {
        updated.status = '';
      }

      return updated;
    }
    return c;
  });

  setCustomers(updatedCustomers);

  const updatedCustomer = updatedCustomers.find(c => c.id === id);

  try {
    await axios.put(`http://localhost:5000/api/customers/${id}`, {
      contacted: updatedCustomer.contacted,
      demo_waiting: updatedCustomer.demo_waiting,
      status: updatedCustomer.status,
      final_status: updatedCustomer.final_status || ''
    });
  } catch (err) {
    console.error(err);
    alert('Failed to update');
  }
};


  // Send WhatsApp & Email alert
  const sendAlert = async (customer) => {
    try {
      const res = await axios.post('http://localhost:5000/api/send-alert', {
        name: customer.name,
        email: customer.email,
        contact_no: customer.contact_no
      });
      if (res.data.success) {
        alert('✅ WhatsApp: ' + res.data.whatsapp + ' | Email: ' + res.data.email);
      } else {
        alert('❌ Failed to send alert');
      }
    } catch (err) {
      console.error(err);
      alert('❌ Failed to send alert');
    }
  };

  // Badge for Status
  const getStatusBadge = (status) => {
    if (!status) return <span className="px-3 py-1 rounded-full bg-gray-300 text-gray-800 text-sm">—</span>;
    if (status === 'Completed') return <span className="px-3 py-1 rounded-full bg-green-600 text-white text-sm">{status}</span>;
    if (status === 'Working Progress') return <span className="px-3 py-1 rounded-full bg-yellow-500 text-white text-sm">{status}</span>;
    return <span className="px-3 py-1 rounded-full bg-gray-400 text-white text-sm">{status}</span>;
  };

  // Final Status Dropdown Style
  const getFinalStatusClass = (value) => {
    switch (value) {
      case 'Accepted':
        return 'bg-green-100 text-green-800 border-green-400';
      case 'Modification':
        return 'bg-yellow-100 text-yellow-800 border-yellow-400';
      case 'Not Interested':
        return 'bg-red-100 text-red-800 border-red-400';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  // Filter for dashboard & reports
  const filteredCustomers = customers.filter(c => {
    if (reportMode) {
      // ✅ Show only rows where Final Status is NOT empty
      if (!c.final_status) return false;

      if (reportType === 'hot') return c.final_status === 'Accepted';
      if (reportType === 'warm') return c.final_status === 'Modification';
      if (reportType === 'cold') return c.final_status === 'Not Interested';

      return true; // If no specific reportType selected, show all with final_status
    }

    if (statusFilter === 'All') return true;
    return (c.status || '').toLowerCase() === statusFilter.toLowerCase();
  });

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-[#8FABB7] to-[#6AB8A4]">
      <h1 className="text-3xl font-bold mb-6 text-white text-center drop-shadow-md">
        Marketing Team - Customers Contacts
      </h1>

      {/* Filters */}
      <div className="flex justify-center gap-4 mb-6">
        <select
          className="px-5 py-2 rounded-lg border border-gray-300 shadow-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0e9687]"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          disabled={reportMode}
        >
          <option>All</option>
          <option>Working Progress</option>
          <option>Completed</option>
        </select>

        {/* Reports Button */}
        <button
          onClick={() => {
            setReportMode(!reportMode);
            setReportType('');
          }}
          className="px-5 py-2 bg-[#0e9687] text-white font-semibold rounded-lg shadow hover:bg-[#088F78] transition"
        >
          {reportMode ? 'Back to Dashboard' : 'Reports'}
        </button>
      </div>

      {/* Report Type Buttons */}
      {reportMode && (
        <div className="flex justify-center gap-4 mb-6">
          <button onClick={() => setReportType('hot')} className="px-4 py-2 bg-red-500 text-white rounded shadow hover:bg-red-600">🔥 Hot Leads</button>
          <button onClick={() => setReportType('warm')} className="px-4 py-2 bg-yellow-500 text-white rounded shadow hover:bg-yellow-600">🌤 Warm Leads</button>
          <button onClick={() => setReportType('cold')} className="px-4 py-2 bg-blue-500 text-white rounded shadow hover:bg-blue-600">❄ Cold Leads</button>
        </div>
      )}

      {/* Desktop Table */}
      <div className="overflow-x-auto hidden md:block">
        <table className="w-full border-collapse bg-white rounded-xl shadow-2xl overflow-hidden">
          <thead className="bg-[#0e9687] text-white text-sm uppercase tracking-wider">
            <tr>
              <th className="p-3 text-center">Name</th>
              <th className="p-3 text-center">Location</th>
              <th className="p-3 text-center">Contact</th>
              <th className="p-3 text-center">Email</th>
              <th className="p-3 text-center">Message</th>
              <th className="p-3 text-center">Contacted</th>
              <th className="p-3 text-center">Send Alert</th>
              <th className="p-3 text-center">Demo Waiting</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Final Status</th>
            </tr>
          </thead>

          <tbody className="text-gray-800">
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center p-6 text-gray-600">
                  🚫 No customers found.
                </td>
              </tr>
            ) : (
              filteredCustomers.map((c, index) => (
                <tr
                  key={c.id}
                  className={`transition hover:bg-[#6AB8A4]/20 ${
                    index % 2 === 0 ? 'bg-[#6AB8A4]/10' : 'bg-white'
                  }`}
                >
                  <td className="p-3">👤 {c.name}</td>
                  <td className="p-3">📍 {c.location}</td>
                  <td className="p-3">📞 {c.contact_no}</td>
                  <td className="p-3">✉️ {c.email}</td>
                  <td className="p-3">📄{c.message}</td>

                  {/* Contacted */}
                  <td className="p-3 text-center">
                    <select
                      value={c.contacted}
                      onChange={(e) => handleToggle(c.id, 'contacted', e.target.value)}
                      className="border rounded px-3 py-1 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0e9687]"
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </td>

                  {/* Send Alert */}
                  <td className="p-3 text-center">
                    {c.contacted === 'Yes' && c.demo_waiting !== 'Yes' && c.status !== 'Completed' && (
                      <button
                        onClick={() => sendAlert(c)}
                        className="bg-[#0e9687] text-white px-3 py-1 rounded hover:bg-[#088F78] transition shadow"
                      >
                        Send Alert
                      </button>
                    )}
                  </td>

                  {/* Demo Waiting */}
                  <td className="p-3 text-center">
                    <select
                      value={c.demo_waiting}
                      onChange={(e) => handleToggle(c.id, 'demo_waiting', e.target.value)}
                      className="border rounded px-3 py-1 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0e9687]"
                    >
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </td>

                  {/* Status */}
                  <td className="p-3 text-center">{getStatusBadge(c.status)}</td>

                  {/* Final Status */}
                  <td className="p-3 text-center">
                    <select
                      value={c.final_status}
                      onChange={(e) => handleToggle(c.id, 'final_status', e.target.value)}
                      className={`border rounded px-3 py-1 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0e9687] ${getFinalStatusClass(c.final_status)}`}
                    >
                      <option value="">—</option>
                      <option>Accepted</option>
                      <option>Modification</option>
                      <option>Not Interested</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
