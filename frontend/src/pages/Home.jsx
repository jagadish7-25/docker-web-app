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

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <h1>Kaasvee Dental Clinic</h1>
          <p>Expert Dental Care in Chandramoulinagar, Guntur</p>
          <p style={{ marginTop: '1rem', fontSize: '1rem' }}>
            Visited by Dr. Vijay Chandra - Dental Surgeon
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/appointment" className="btn btn-primary">Book Appointment</Link>
            <Link to="/services" className="btn btn-secondary">View Services</Link>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="services">
        <div className="container">
          <h2 className="section-title">Our Services</h2>
          <p className="section-subtitle">Comprehensive dental care for the whole family</p>
          <div className="services-grid">
            {services.map(service => (
              <div key={service.id} className="service-card">
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                {service.price && <p className="price">₹{service.price}</p>}
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/services" className="btn btn-primary">View All Services</Link>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="info-section">
        <div className="container">
          <div className="info-grid">
            <div className="info-card">
              <h3>🕐 Working Hours</h3>
              <ul>
                <li><strong>Monday - Sunday</strong></li>
                <li>Morning: 10:00 AM - 02:00 PM</li>
                <li>Evening: 05:00 PM - 09:00 PM</li>
              </ul>
            </div>
            <div className="info-card">
              <h3>📍 Location</h3>
              <p>Chandramoulinagar</p>
              <p>Guntur, Andhra Pradesh</p>
              <p style={{ marginTop: '1rem', color: '#4F46E5' }}>
                Easily accessible from all parts of Guntur
              </p>
            </div>
            <div className="info-card">
              <h3>🦷 Services</h3>
              <ul>
                <li>Cosmetic / Aesthetic Dentistry</li>
                <li>Ceramic Veneers / Crowns</li>
                <li>Root Canal Treatment</li>
                <li>Dental Implants</li>
                <li>Teeth Whitening</li>
                <li>Orthodontics</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
