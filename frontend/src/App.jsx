import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import BookAppointment from './pages/BookAppointment';
import Services from './pages/Services';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';

function App() {
  return (
    <Router>
      <div className="app">
        <header>
          <div className="container">
            <div className="logo">
              <span>🦷</span>
              <span>Kaasvee Dental Clinic</span>
            </div>
            <nav>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/services">Services</Link></li>
                <li><Link to="/appointment">Book Appointment</Link></li>
                <li><Link to="/contact">Contact</Link></li>
                <li><Link to="/admin">Admin</Link></li>
              </ul>
            </nav>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/appointment" element={<BookAppointment />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Routes>

        <footer>
          <div className="container">
            <div className="footer-content">
              <div className="footer-section">
                <h4>Kaasvee Dental Clinic</h4>
                <p>Chandramoulinagar, Guntur</p>
                <p>Andhra Pradesh</p>
              </div>
              <div className="footer-section">
                <h4>Timings</h4>
                <p>Mon - Sun</p>
                <p>10:00 AM - 02:00 PM</p>
                <p>05:00 PM - 09:00 PM</p>
              </div>
              <div className="footer-section">
                <h4>Contact</h4>
                <p>Dr. Vijay Chandra</p>
                <p>Dental Surgeon</p>
              </div>
            </div>
            <div className="footer-bottom">
              <p>&copy; 2024 Kaasvee Dental Clinic. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
