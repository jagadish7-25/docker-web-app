import React from 'react';
import { Link } from 'react-router-dom';

function Contact() {
  return (
    <div className="contact-section">
      <div className="container">
        <h2 className="section-title">Contact Us</h2>
        <p className="section-subtitle">Get in touch with Kaasvee Dental Clinic</p>

        <div className="info-grid" style={{ marginTop: '2rem' }}>
          <div className="info-card">
            <h3>📍 Clinic Address</h3>
            <p><strong>Kaasvee Dental Clinic</strong></p>
            <p>Chandramoulinagar</p>
            <p>Guntur, Andhra Pradesh</p>
          </div>

          <div className="info-card">
            <h3>🕐 Working Hours</h3>
            <p><strong>Monday - Sunday</strong></p>
            <p>Morning: 10:00 AM - 02:00 PM</p>
            <p>Evening: 05:00 PM - 09:00 PM</p>
          </div>

          <div className="info-card">
            <h3>👨‍⚕️ Doctor</h3>
            <p><strong>Dr. Vijay Chandra</strong></p>
            <p>Dental Surgeon</p>
            <p>Expert in all dental procedures</p>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Ready to schedule your visit?</h3>
          <Link to="/appointment" className="btn btn-primary">Book Appointment Now</Link>
        </div>
      </div>
    </div>
  );
}

export default Contact;
