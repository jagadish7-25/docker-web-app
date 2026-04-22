import React, { useState, useEffect } from 'react';
import api from '../api';

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/services')
      .then(res => {
        setServices(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="services">
      <div className="container">
        <h2 className="section-title">Our Dental Services</h2>
        <p className="section-subtitle">Comprehensive care for your dental health</p>

        <div className="services-grid">
          {services.map(service => (
            <div key={service.id} className="service-card">
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', fontSize: '0.9rem', color: '#6b7280' }}>
                <span>⏱️ {service.duration_minutes} mins</span>
                {service.price && <span>💰 ₹{service.price}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Services;
