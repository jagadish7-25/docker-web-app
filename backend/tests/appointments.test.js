const request = require('supertest');
const app = require('../src/index');
const db = require('../src/db');

describe('Appointment API', () => {
  beforeAll(async () => {
    // Run migrations
    await db.query(`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        description TEXT,
        duration_minutes INTEGER DEFAULT 30,
        price DECIMAL(10, 2),
        is_active BOOLEAN DEFAULT true
      )
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS patients (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20) NOT NULL
      )
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id SERIAL PRIMARY KEY,
        patient_id INTEGER REFERENCES patients(id),
        service_id INTEGER REFERENCES services(id),
        appointment_date DATE NOT NULL,
        appointment_time TIME NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        notes TEXT
      )
    `);
  });

  afterAll(async () => {
    await db.query('DROP TABLE IF EXISTS appointments');
    await db.query('DROP TABLE IF EXISTS patients');
    await db.query('DROP TABLE IF EXISTS services');
    await db.pool.end();
  });

  describe('GET /api/services', () => {
    it('should return all services', async () => {
      const response = await request(app).get('/api/services');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('POST /api/appointments', () => {
    it('should create a new appointment', async () => {
      const appointmentData = {
        patient_first_name: 'John',
        patient_last_name: 'Doe',
        patient_email: 'john@example.com',
        patient_phone: '+91-9876543210',
        appointment_date: '2024-12-25',
        appointment_time: '10:00',
        notes: 'First visit',
      };

      const response = await request(app)
        .post('/api/appointments')
        .send(appointmentData);

      expect(response.status).toBe(201);
      expect(response.body.message).toContain('successfully');
      expect(response.body.appointment).toBeDefined();
    });

    it('should reject invalid email', async () => {
      const appointmentData = {
        patient_first_name: 'Jane',
        patient_last_name: 'Doe',
        patient_email: 'invalid-email',
        patient_phone: '+91-9876543210',
        appointment_date: '2024-12-25',
        appointment_time: '11:00',
      };

      const response = await request(app)
        .post('/api/appointments')
        .send(appointmentData);

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('should reject missing required fields', async () => {
      const response = await request(app)
        .post('/api/appointments')
        .send({});

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/appointments', () => {
    it('should return all appointments', async () => {
      const response = await request(app).get('/api/appointments');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('healthy');
    });
  });
});
