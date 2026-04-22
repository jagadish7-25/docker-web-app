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

  if (loading) return <div className="spinner"></div>;

  return (
    <div className="admin-dashboard">
      <div className="hero-bg-shapes">
        <div className="shape shape-1"></div>
      </div>

      <div className="container">
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2.5rem',
          padding: '1.5rem 2rem',
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)'
        }}>
          <div>
            <h2 style={{ color: 'white', fontSize: '1.8rem', marginBottom: '0.25rem' }}>Dashboard</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>Manage appointments & patients</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: 'white', fontWeight: 500, margin: 0 }}>{user?.username}</p>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', margin: 0 }}>{user?.role}</p>
            </div>
            <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem' }}>
              Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="info-grid" style={{ marginBottom: '2.5rem' }}>
          <div className="info-card" style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.1) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.3)'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📅</div>
            <h3 style={{ fontSize: '2.5rem', color: '#a5b4fc', marginBottom: '0.5rem' }}>{appointments.length}</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)' }}>Total Appointments</p>
          </div>
          <div className="info-card" style={{
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(134, 239, 172, 0.1) 100%)',
            border: '1px solid rgba(34, 197, 94, 0.3)'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✅</div>
            <h3 style={{ fontSize: '2.5rem', color: '#4ade80', marginBottom: '0.5rem' }}>
              {appointments.filter(a => a.status === 'confirmed').length}
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.7)' }}>Confirmed</p>
          </div>
          <div className="info-card" style={{
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(251, 191, 36, 0.1) 100%)',
            border: '1px solid rgba(245, 158, 11, 0.3)'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>⏳</div>
            <h3 style={{ fontSize: '2.5rem', color: '#fbbf24', marginBottom: '0.5rem' }}>
              {appointments.filter(a => a.status === 'pending').length}
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.7)' }}>Pending</p>
          </div>
          <div className="info-card" style={{
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(96, 165, 250, 0.1) 100%)',
            border: '1px solid rgba(59, 130, 246, 0.3)'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>👥</div>
            <h3 style={{ fontSize: '2.5rem', color: '#60a5fa', marginBottom: '0.5rem' }}>{patients.length}</h3>
            <p style={{ color: 'rgba(255,255,255,0.7)' }}>Total Patients</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
          <button
            className={`btn ${activeTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('appointments')}
            style={{ padding: '0.75rem 2rem' }}
          >
            📅 Appointments
          </button>
          <button
            className={`btn ${activeTab === 'patients' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('patients')}
            style={{ padding: '0.75rem 2rem' }}
          >
            👥 Patients
          </button>
        </div>

        {/* Appointments Table */}
        {activeTab === 'appointments' && (
          <div className="form-card" style={{ maxWidth: '100%', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <h3 style={{ color: 'white', margin: 0 }}>All Appointments</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
                Manage and track appointment status
              </p>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Patient</th>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Date</th>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Time</th>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Service</th>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Status</th>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(apt => (
                    <tr key={apt.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ color: 'white', fontWeight: 500 }}>{apt.first_name} {apt.last_name}</span>
                        <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>{apt.email}</div>
                      </td>
                      <td style={{ padding: '1rem', color: 'rgba(255,255,255,0.7)' }}>
                        {new Date(apt.appointment_date).toLocaleDateString('en-IN', { day: 'short', month: 'short', year: 'numeric' })}
                      </td>
                      <td style={{ padding: '1rem', color: 'rgba(255,255,255,0.7)' }}>{apt.appointment_time}</td>
                      <td style={{ padding: '1rem', color: 'rgba(255,255,255,0.7)' }}>{apt.service_name || 'General'}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.35rem 0.85rem',
                          borderRadius: '50px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          background: getStatusBg(apt.status),
                          color: 'white',
                          textTransform: 'capitalize',
                        }}>
                          {apt.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <select
                          value={apt.status}
                          onChange={(e) => updateStatus(apt.id, e.target.value)}
                          style={{
                            padding: '0.5rem 0.75rem',
                            marginRight: '0.5rem',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '8px',
                            color: 'white',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="pending" style={{ background: '#1e293b' }}>Pending</option>
                          <option value="confirmed" style={{ background: '#1e293b' }}>Confirmed</option>
                          <option value="completed" style={{ background: '#1e293b' }}>Completed</option>
                          <option value="cancelled" style={{ background: '#1e293b' }}>Cancelled</option>
                          <option value="no-show" style={{ background: '#1e293b' }}>No-show</option>
                        </select>
                        <button
                          onClick={() => deleteAppointment(apt.id)}
                          className="btn btn-secondary"
                          style={{
                            padding: '0.5rem 1rem',
                            background: 'rgba(239, 68, 68, 0.2)',
                            color: '#f87171',
                            border: '1px solid rgba(239, 68, 68, 0.3)'
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {appointments.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
                        📭 No appointments found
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
          <div className="form-card" style={{ maxWidth: '100%', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <h3 style={{ color: 'white', margin: 0 }}>All Patients</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>
                Patient database and contact information
              </p>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Name</th>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Email</th>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Phone</th>
                    <th style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>Location</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map(patient => (
                    <tr key={patient.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ color: 'white', fontWeight: 500 }}>{patient.first_name} {patient.last_name}</span>
                      </td>
                      <td style={{ padding: '1rem', color: 'rgba(255,255,255,0.7)' }}>{patient.email}</td>
                      <td style={{ padding: '1rem', color: 'rgba(255,255,255,0.7)' }}>{patient.phone}</td>
                      <td style={{ padding: '1rem', color: 'rgba(255,255,255,0.7)' }}>{patient.city}, {patient.state}</td>
                    </tr>
                  ))}
                  {patients.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
                        👥 No patients found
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

function getStatusBg(status) {
  const colors = {
    pending: 'linear-gradient(135deg, #f59e0b, #d97706)',
    confirmed: 'linear-gradient(135deg, #22c55e, #16a34a)',
    completed: 'linear-gradient(135deg, #3b82f6, #2563eb)',
    cancelled: 'linear-gradient(135deg, #ef4444, #dc2626)',
    'no-show': 'linear-gradient(135deg, #6b7280, #4b5563)',
  };
  return colors[status] || colors['no-show'];
}

export default AdminDashboard;
