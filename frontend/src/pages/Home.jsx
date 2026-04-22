import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Home() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    api.get('/services')
      .then(res => setServices(res.data.slice(0, 6)))
      .catch(console.error);
  }, []);

  // Service icon mapping
  const getServiceIcon = (name, index) => {
    const icons = ['🦷', '✨', '🔬', '💎', '🛡️', '🌟', '💉', '👶', '🚨', '⚕️'];
    return icons[index % icons.length] || '🦷';
  };

  return (
    <div className="home">
      {/* Hero Section with 3D Elements */}
      <section className="hero">
        <div className="hero-bg-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>

        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">✨ Welcome to Kaasvee Dental Clinic</span>
            <h1>Your Perfect Smile <br />Starts Here</h1>
            <p>
              Experience world-class dental care at Kaasvee Dental Clinic,
              Chandramoulinagar, Guntur. Led by Dr. Vijay Chandra - your trusted dental surgeon.
            </p>
            <div className="hero-buttons">
              <Link to="/appointment" className="btn btn-primary">
                📅 Book Appointment
              </Link>
              <Link to="/services" className="btn btn-secondary">
                🦷 Explore Services
              </Link>
            </div>
          </div>

          {/* 3D Floating Element */}
          <div className="hero-3d-element">
            <div className="tooth-3d">🦷</div>
          </div>
        </div>
      </section>

      {/* Services Section - 3D Cards */}
      <section className="services">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Our Services</span>
            <h2 className="section-title">Advanced Dental Care</h2>
            <p className="section-subtitle">
              Comprehensive treatments tailored to your unique smile needs
            </p>
          </div>

          <div className="services-grid">
            {services.map((service, index) => (
              <div key={service.id} className="service-card fade-in">
                <div className="service-icon">
                  {getServiceIcon(service.name, index)}
                </div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <div className="service-duration">
                  ⏱️ {service.duration_minutes} mins
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/services" className="btn btn-primary">
              View All Services →
            </Link>
          </div>
        </div>
      </section>

      {/* Info Section with Glassmorphism */}
      <section className="info-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Why Choose Us</span>
            <h2 className="section-title">Experience the Difference</h2>
          </div>

          <div className="info-grid">
            <div className="info-card fade-in">
              <h3>
                <span className="icon">🕐</span>
                Working Hours
              </h3>
              <ul>
                <li><strong>Monday - Sunday</strong></li>
                <li>Morning: 10:00 AM - 02:00 PM</li>
                <li>Evening: 05:00 PM - 09:00 PM</li>
                <li>Weekend appointments available</li>
              </ul>
            </div>

            <div className="info-card fade-in">
              <h3>
                <span className="icon">📍</span>
                Visit Us
              </h3>
              <ul>
                <li>Chandramoulinagar, Guntur</li>
                <li>Andhra Pradesh, India</li>
                <li>Easy parking available</li>
                <li>Wheelchair accessible</li>
              </ul>
            </div>

            <div className="info-card fade-in">
              <h3>
                <span className="icon">🦷</span>
                Our Services
              </h3>
              <ul>
                <li>Cosmetic & Aesthetic Dentistry</li>
                <li>Ceramic Veneers / Crowns</li>
                <li>Root Canal Treatment</li>
                <li>Dental Implants & More</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="appointment-section" style={{ background: 'none' }}>
        <div className="container">
          <div className="form-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <h2 style={{ marginBottom: '1rem' }}>Ready for a Healthier Smile?</h2>
            <p className="section-subtitle" style={{ marginBottom: '2rem' }}>
              Book your appointment today and experience personalized dental care
            </p>
            <Link to="/appointment" className="btn btn-primary btn-submit" style={{ maxWidth: '300px' }}>
              Schedule Your Visit
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
