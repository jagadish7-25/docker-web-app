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

  // Service icon mapping
  const getServiceIcon = (name, index) => {
    const icons = ['🦷', '✨', '🔬', '💎', '🛡️', '🌟', '💉', '👶', '🚨', '⚕️', '🔍', '💊'];
    return icons[index % icons.length] || '🦷';
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="services">
      <div className="container">
        <div className="section-header">
          <span className="section-badge">Our Services</span>
          <h2 className="section-title">Complete Dental Care</h2>
          <p className="section-subtitle">
            Advanced treatments with compassionate care for your perfect smile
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
                ⏱️ {service.duration_minutes} mins treatment
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Services;
