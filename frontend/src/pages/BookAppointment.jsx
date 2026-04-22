import React, { useState, useEffect } from 'react';
import api from '../api';

function BookAppointment() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [formData, setFormData] = useState({
    patient_first_name: '',
    patient_last_name: '',
    patient_email: '',
    patient_phone: '',
    patient_dob: '',
    appointment_date: '',
    appointment_time: '',
    service_id: '',
    notes: '',
  });

  useEffect(() => {
    api.get('/services')
      .then(res => setServices(res.data))
      .catch(console.error);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await api.post('/appointments', formData);
      setMessage({ type: 'success', text: response.data.message });
      setFormData({
        patient_first_name: '',
        patient_last_name: '',
        patient_email: '',
        patient_phone: '',
        patient_dob: '',
        appointment_date: '',
        appointment_time: '',
        service_id: '',
        notes: '',
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to book appointment',
      });
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="appointment-section">
      <div className="hero-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
      </div>

      <div className="container">
        <div className="section-header">
          <span className="section-badge">📅 Book Online</span>
          <h2 className="section-title">Schedule Your Visit</h2>
          <p className="section-subtitle">
            Quick and easy appointment booking - Confirmation email sent automatically
          </p>
        </div>

        <div className="form-card">
          {message && (
            <div className={`alert alert-${message.type}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <h3 style={{ color: '#a5b4fc', marginBottom: '0.5rem', fontSize: '1.2rem' }}>
                👤 Patient Information
              </h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
                Tell us about yourself
              </p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="patient_first_name"
                  value={formData.patient_first_name}
                  onChange={handleChange}
                  placeholder="John"
                  required
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="patient_last_name"
                  value={formData.patient_last_name}
                  onChange={handleChange}
                  placeholder="Doe"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="patient_email"
                  value={formData.patient_email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="patient_phone"
                  value={formData.patient_phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Date of Birth (Optional)</label>
              <input
                type="date"
                name="patient_dob"
                value={formData.patient_dob}
                onChange={handleChange}
              />
            </div>

            <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', marginTop: '1rem' }}>
              <h3 style={{ color: '#a5b4fc', marginBottom: '0.5rem', fontSize: '1.2rem' }}>
                📅 Appointment Details
              </h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
                Choose your preferred date and time
              </p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Preferred Date</label>
                <input
                  type="date"
                  name="appointment_date"
                  value={formData.appointment_date}
                  onChange={handleChange}
                  min={today}
                  required
                />
              </div>
              <div className="form-group">
                <label>Preferred Time</label>
                <input
                  type="time"
                  name="appointment_time"
                  value={formData.appointment_time}
                  onChange={handleChange}
                  min="10:00"
                  max="21:00"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Select Treatment</label>
              <select
                name="service_id"
                value={formData.service_id}
                onChange={handleChange}
                style={{ cursor: 'pointer' }}
              >
                <option value="">-- Choose a Service --</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Additional Notes (Optional)</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="4"
                placeholder="Share any specific concerns, symptoms, or requirements..."
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: '20px', height: '20px', border-width: '2px', margin: 0 }}></span>
                  Booking...
                </>
              ) : (
                <>✓ Confirm Appointment</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default BookAppointment;
