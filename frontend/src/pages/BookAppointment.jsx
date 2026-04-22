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

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="appointment-section">
      <div className="container">
        <h2 className="section-title">Book an Appointment</h2>
        <p className="section-subtitle">Schedule your visit online - Confirmation email will be sent automatically</p>

        <div className="form-card">
          {message && (
            <div className={`alert alert-${message.type}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <h3 style={{ marginBottom: '1.5rem', color: '#4F46E5' }}>Patient Information</h3>

            <div className="form-row">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  name="patient_first_name"
                  value={formData.patient_first_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  name="patient_last_name"
                  value={formData.patient_last_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="patient_email"
                  value={formData.patient_email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  name="patient_phone"
                  value={formData.patient_phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="patient_dob"
                value={formData.patient_dob}
                onChange={handleChange}
              />
            </div>

            <h3 style={{ marginBottom: '1.5rem', color: '#4F46E5', marginTop: '2rem' }}>Appointment Details</h3>

            <div className="form-row">
              <div className="form-group">
                <label>Preferred Date *</label>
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
                <label>Preferred Time *</label>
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
              <label>Select Service</label>
              <select
                name="service_id"
                value={formData.service_id}
                onChange={handleChange}
              >
                <option value="">-- Select a Service --</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.name} {service.price && `- ₹${service.price}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Additional Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
                placeholder="Any specific concerns or requirements..."
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default BookAppointment;
