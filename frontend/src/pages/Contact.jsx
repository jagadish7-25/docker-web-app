import React from 'react';
import { Link } from 'react-router-dom';

function Contact() {
  return (
    <div className="contact-section">
      <div className="hero-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-3"></div>
      </div>

      <div className="container">
        <div className="section-header">
          <span className="section-badge">📞 Get In Touch</span>
          <h2 className="section-title">Visit Our Clinic</h2>
          <p className="section-subtitle">
            We're here to help you achieve your perfect smile
          </p>
        </div>

        <div className="info-grid">
          <div className="info-card fade-in">
            <h3>
              <span className="icon">📍</span>
              Clinic Address
            </h3>
            <ul style={{ listStyle: 'none' }}>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                <strong style={{ color: 'white' }}>Kaasvee Dental Clinic</strong>
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                Chandramoulinagar
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                Guntur, Andhra Pradesh
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0', color: '#a5b4fc' }}>
                🚗 Easy parking available
              </li>
            </ul>
          </div>

          <div className="info-card fade-in">
            <h3>
              <span className="icon">🕐</span>
              Working Hours
            </h3>
            <ul style={{ listStyle: 'none' }}>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                <strong style={{ color: 'white' }}>Monday - Sunday</strong>
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                ☀️ Morning: 10:00 AM - 02:00 PM
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                🌙 Evening: 05:00 PM - 09:00 PM
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0', color: '#4ade80' }}>
                ✓ Weekend appointments available
              </li>
            </ul>
          </div>

          <div className="info-card fade-in">
            <h3>
              <span className="icon">👨‍⚕️</span>
              Our Doctor
            </h3>
            <ul style={{ listStyle: 'none' }}>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                <strong style={{ color: 'white' }}>Dr. Vijay Chandra</strong>
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                Dental Surgeon
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0' }}>
                Expert in all dental procedures
              </li>
              <li style={{ background: 'none', border: 'none', padding: '0.5rem 0', color: '#a5b4fc' }}>
                ⭐ 15+ years experience
              </li>
            </ul>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '4rem' }}>
          <div className="form-card" style={{ display: 'inline-block', padding: '2rem 3rem', maxWidth: '500px' }}>
            <h3 style={{ color: 'white', marginBottom: '1rem' }}>Ready to schedule your visit?</h3>
            <p className="section-subtitle" style={{ marginBottom: '1.5rem' }}>
              Book your appointment online and skip the wait
            </p>
            <Link to="/appointment" className="btn btn-primary">
              Book Appointment Now →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Contact;
