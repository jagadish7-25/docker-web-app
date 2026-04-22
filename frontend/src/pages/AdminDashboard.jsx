import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

function AdminDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !user) {
      navigate('/admin');
      return;
    }

    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [aptRes, patRes] = await Promise.all([
        api.get('/admin/appointments'),
        api.get('/admin/patients'),
      ]);
      setAppointments(aptRes.data);
      setPatients(patRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/admin');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/appointments/${id}/status`, { status });
      loadData();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const deleteAppointment = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await api.delete(`/admin/appointments/${id}`);
        loadData();
      } catch (error) {
        console.error('Failed to delete:', error);
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#F59E0B',
      confirmed: '#10B981',
      completed: '#3B82F6',
      cancelled: '#EF4444',
      'no-show': '#6B7280',
    };
    return colors[status] || '#6B7280';
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div className="admin-dashboard" style={{ padding: '2rem 0' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>Admin Dashboard</h2>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span>Welcome, {user?.username}</span>
            <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Logout</button>
          </div>
        </div>

        {/* Stats */}
        <div className="info-grid" style={{ marginBottom: '2rem' }}>
          <div className="info-card" style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '2rem', color: '#4F46E5' }}>{appointments.length}</h3>
            <p>Total Appointments</p>
          </div>
          <div className="info-card" style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '2rem', color: '#10B981' }}>
              {appointments.filter(a => a.status === 'confirmed').length}
            </h3>
            <p>Confirmed</p>
          </div>
          <div className="info-card" style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '2rem', color: '#F59E0B' }}>
              {appointments.filter(a => a.status === 'pending').length}
            </h3>
            <p>Pending</p>
          </div>
          <div className="info-card" style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '2rem', color: '#3B82F6' }}>{patients.length}</h3>
            <p>Total Patients</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ marginBottom: '1rem' }}>
          <button
            className={`btn ${activeTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('appointments')}
            style={{ marginRight: '0.5rem' }}
          >
            Appointments
          </button>
          <button
            className={`btn ${activeTab === 'patients' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('patients')}
          >
            Patients
          </button>
        </div>

        {/* Appointments Table */}
        {activeTab === 'appointments' && (
          <div className="form-card" style={{ maxWidth: '100%' }}>
            <h3 style={{ marginBottom: '1rem' }}>All Appointments</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb', textAlign: 'left' }}>
                    <th style={{ padding: '1rem' }}>Patient</th>
                    <th style={{ padding: '1rem' }}>Date</th>
                    <th style={{ padding: '1rem' }}>Time</th>
                    <th style={{ padding: '1rem' }}>Service</th>
                    <th style={{ padding: '1rem' }}>Status</th>
                    <th style={{ padding: '1rem' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(apt => (
                    <tr key={apt.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '1rem' }}>
                        {apt.first_name} {apt.last_name}
                        <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{apt.email}</div>
                      </td>
                      <td style={{ padding: '1rem' }}>{new Date(apt.appointment_date).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem' }}>{apt.appointment_time}</td>
                      <td style={{ padding: '1rem' }}>{apt.service_name || 'General'}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '9999px',
                          fontSize: '0.85rem',
                          background: getStatusColor(apt.status),
                          color: 'white',
                        }}>
                          {apt.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <select
                          value={apt.status}
                          onChange={(e) => updateStatus(apt.id, e.target.value)}
                          style={{ padding: '0.5rem', marginRight: '0.5rem' }}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="no-show">No-show</option>
                        </select>
                        <button
                          onClick={() => deleteAppointment(apt.id)}
                          className="btn btn-secondary"
                          style={{ padding: '0.5rem 1rem', background: '#EF4444', color: 'white' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {appointments.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                        No appointments found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Patients Table */}
        {activeTab === 'patients' && (
          <div className="form-card" style={{ maxWidth: '100%' }}>
            <h3 style={{ marginBottom: '1rem' }}>All Patients</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb', textAlign: 'left' }}>
                    <th style={{ padding: '1rem' }}>Name</th>
                    <th style={{ padding: '1rem' }}>Email</th>
                    <th style={{ padding: '1rem' }}>Phone</th>
                    <th style={{ padding: '1rem' }}>Location</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(patient => (
                    <tr key={patient.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '1rem' }}>{patient.first_name} {patient.last_name}</td>
                      <td style={{ padding: '1rem' }}>{patient.email}</td>
                      <td style={{ padding: '1rem' }}>{patient.phone}</td>
                      <td style={{ padding: '1rem' }}>{patient.city}, {patient.state}</td>
                    </tr>
                  ))}
                  {patients.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                        No patients found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
