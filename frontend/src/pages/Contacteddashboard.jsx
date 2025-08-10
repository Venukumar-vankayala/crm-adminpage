import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  FaUser,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaRegStickyNote,
  FaSearch,
  FaFire,
  FaCloudSun,
  FaSnowflake,
} from 'react-icons/fa';

export default function Contacteddashboard() {
  const [customers, setCustomers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [reportMode, setReportMode] = useState(false);
  const [reportType, setReportType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [sentCustomers, setSentCustomers] = useState([]);

  // Fetch customers
  useEffect(() => {
    axios
      .get('http://localhost:5000/api/customers')
      .then((res) => {
        const withDefaults = res.data.map((c) => ({
          ...c,
          contacted: c.contacted || 'No',
          demo_waiting: c.demo_waiting || 'No',
          final_status: c.final_status || '',
        }));
        setCustomers(withDefaults);
      })
      .catch((err) => console.error(err));
  }, []);

  // Handle updates
  const handleToggle = async (id, field, value) => {
    const updatedCustomers = customers.map((c) => {
      if (c.id === id) {
        let updated = { ...c, [field]: value };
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
    const updatedCustomer = updatedCustomers.find((c) => c.id === id);

    try {
      await axios.put(`http://localhost:5000/api/customers/${id}`, {
        contacted: updatedCustomer.contacted,
        demo_waiting: updatedCustomer.demo_waiting,
        status: updatedCustomer.status,
        final_status: updatedCustomer.final_status || '',
      });
    } catch (err) {
      console.error(err);
      alert('Failed to update');
    }
  };

  // Send Alert
  const sendAlert = async (customer) => {
    try {
      const res = await axios.post('http://localhost:5000/api/send-alert', {
        name: customer.name,
        email: customer.email,
        contact_no: customer.contact_no,
      });
      if (res.data.success) {
        alert('✅ WhatsApp: ' + res.data.whatsapp + ' | Email: ' + res.data.email);
        setSentCustomers((prev) => [...prev, customer.id]);
      } else {
        alert('❌ Failed to send alert');
      }
    } catch (err) {
      console.error(err);
      alert('❌ Failed to send alert');
    }
  };

  // Status Badge
  const getStatusBadge = (status) => {
    if (!status)
      return <span className="px-3 py-1 rounded-full bg-gray-300 text-gray-800 text-xs">—</span>;
    if (status === 'Completed')
      return <span className="px-3 py-1 rounded-full bg-green-600 text-white text-xs">{status}</span>;
    if (status === 'Working Progress')
      return <span className="px-3 py-1 rounded-full bg-yellow-500 text-white text-xs">{status}</span>;
    return <span className="px-3 py-1 rounded-full bg-gray-400 text-white text-xs">{status}</span>;
  };

  // Final Status Class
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

  // Filtering + Search
  const filteredCustomers = customers
    .filter((c) => {
      if (reportMode) {
        if (!c.final_status) return false;
        if (reportType === 'hot') return c.final_status === 'Accepted';
        if (reportType === 'warm') return c.final_status === 'Modification';
        if (reportType === 'cold') return c.final_status === 'Not Interested';
        return true;
      }
      if (statusFilter === 'All') return true;
      return (c.status || '').toLowerCase() === statusFilter.toLowerCase();
    })
    .filter((c) =>
      [c.name, c.location, c.email, c.contact_no, c.message]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

  // Pagination
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-[#8FABB7] to-[#6AB8A4]">
      <h1 className="text-3xl font-bold mb-6 text-white text-center drop-shadow-md">
        Marketing Team - Customers Contacts
      </h1>

      {/* Filters & Search */}
      <div className="flex flex-wrap justify-center gap-4 mb-6">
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

        <div className="flex items-center bg-white border rounded-lg shadow-md px-3 w-64">
          <FaSearch className="text-gray-500 mr-2" />
          <input
            type="text"
            placeholder="Search..."
            className="outline-none py-2 w-full"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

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
          <button
            onClick={() => setReportType('hot')}
            className={`px-4 py-2 rounded shadow flex items-center gap-2 ${
              reportType === 'hot' ? 'bg-red-600 text-white' : 'bg-red-200 text-red-700'
            }`}
          >
            <FaFire /> Hot Leads
          </button>
          <button
            onClick={() => setReportType('warm')}
            className={`px-4 py-2 rounded shadow flex items-center gap-2 ${
              reportType === 'warm' ? 'bg-yellow-500 text-white' : 'bg-yellow-200 text-yellow-800'
            }`}
          >
            <FaCloudSun /> Warm Leads
          </button>
          <button
            onClick={() => setReportType('cold')}
            className={`px-4 py-2 rounded shadow flex items-center gap-2 ${
              reportType === 'cold' ? 'bg-blue-600 text-white' : 'bg-blue-200 text-blue-800'
            }`}
          >
            <FaSnowflake /> Cold Leads
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto max-h-[70vh] border rounded-xl shadow-lg">
        <table className="w-full border-collapse bg-white rounded-xl">
          <thead className="bg-[#0e9687] text-white text-sm uppercase tracking-wider sticky top-0 shadow-md">
            <tr>
              <th className="p-3 w-32"><FaUser className="inline mr-1" /> Name</th>
              <th className="p-3 w-32"><FaMapMarkerAlt className="inline mr-1" /> Location</th>
              <th className="p-3 w-44"><FaEnvelope className="inline mr-1" /> Email</th>
              <th className="p-3 w-32"><FaPhoneAlt className="inline mr-1" /> Phone</th>
              <th className="p-3 w-64"><FaRegStickyNote className="inline mr-1" /> Message</th>
              <th className="p-3 w-28">Contacted</th>
              <th className="p-3 w-28">Send Alert</th>
              <th className="p-3 w-28">Demo Waiting</th>
              <th className="p-3 w-28">Status</th>
              <th className="p-3 w-32">Final Status</th>
            </tr>
          </thead>

          <tbody className="text-gray-800 text-sm">
            {paginatedCustomers.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center p-6 text-gray-600">
                  🚫 No customers found.
                </td>
              </tr>
            ) : (
              paginatedCustomers.map((c, index) => (
                <tr
                  key={c.id}
                  className={`transition hover:bg-[#6AB8A4]/20 ${
                    index % 2 === 0 ? 'bg-[#6AB8A4]/10' : 'bg-white'
                  }`}
                >
                  <td className="p-3 text-center truncate">{c.name}</td>
                  <td className="p-3  text-center truncate">{c.location}</td>
                  <td className="p-3 text-center truncate">{c.email}</td>
                  <td className="p-3 text-center truncate">{c.contact_no}</td>
                  <td className="p-3 text-center truncate">{c.message}</td>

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
                      sentCustomers.includes(c.id) ? (
                        <span className="text-green-600 font-semibold">Sent ✅</span>
                      ) : (
                        <button
                          onClick={() => sendAlert(c)}
                          className="bg-[#0e9687] text-white px-3 py-1 rounded hover:bg-[#088F78] transition shadow"
                        >
                          Send
                        </button>
                      )
                    )}
                  </td>

                  {/* Demo Waiting */}
                  <td className="p-3 text-center">
                    <select
                      value={c.demo_waiting}
                      onChange={(e) => handleToggle(c.id, 'demo_waiting', e.target.value)}
                      disabled={c.contacted !== 'Yes'} // ✅ Only editable if Contacted = Yes
                      className={`border rounded px-3 py-1 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0e9687] ${
                        c.contacted !== 'Yes' ? 'bg-gray-200 cursor-not-allowed' : ''
                      }`}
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
                      disabled={c.demo_waiting !== 'Yes'} // ✅ Only editable if Demo Waiting = Yes
                      className={`border rounded px-3 py-1 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0e9687] ${getFinalStatusClass(
                        c.final_status
                      )} ${c.demo_waiting !== 'Yes' ? 'bg-gray-200 cursor-not-allowed' : ''}`}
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

      {/* Pagination */}
      <div className="flex justify-center items-center gap-3 mt-4">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
          className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
        >
          Prev
        </button>
        <span className="font-semibold text-white">
          Page {currentPage} of {totalPages || 1}
        </span>
        <button
          disabled={currentPage === totalPages || totalPages === 0}
          onClick={() => setCurrentPage((p) => p + 1)}
          className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
