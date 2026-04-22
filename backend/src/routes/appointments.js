const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../db');
const emailService = require('../services/emailService');
const router = express.Router();

// Get all appointments (admin only)
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT a.*,
             p.first_name, p.last_name, p.email, p.phone,
             s.name as service_name, s.duration_minutes, s.price
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      LEFT JOIN services s ON a.service_id = s.id
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Get appointments by date
router.get('/date/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const result = await db.query(`
      SELECT a.*,
             p.first_name, p.last_name, p.email, p.phone,
             s.name as service_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      LEFT JOIN services s ON a.service_id = s.id
      WHERE a.appointment_date = $1
      ORDER BY a.appointment_time
    `, [date]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// Create new appointment (public booking)
router.post('/', [
  body('patient_email').isEmail().withMessage('Valid email is required'),
  body('patient_first_name').notEmpty().withMessage('First name is required'),
  body('patient_last_name').notEmpty().withMessage('Last name is required'),
  body('patient_phone').notEmpty().withMessage('Phone number is required'),
  body('appointment_date').isDate().withMessage('Valid date is required'),
  body('appointment_time').matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Time must be in HH:MM format'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    const {
      patient_email,
      patient_first_name,
      patient_last_name,
      patient_phone,
      patient_dob,
      patient_address,
      appointment_date,
      appointment_time,
      service_id,
      notes,
    } = req.body;

    // Find or create patient
    let patientResult = await client.query(
      'SELECT id FROM patients WHERE email = $1',
      [patient_email]
    );

    let patientId;
    if (patientResult.rows.length > 0) {
      patientId = patientResult.rows[0].id;
    } else {
      patientResult = await client.query(
        `INSERT INTO patients (first_name, last_name, email, phone, date_of_birth, address)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [patient_first_name, patient_last_name, patient_email, patient_phone, patient_dob || null, patient_address || null]
      );
      patientId = patientResult.rows[0].id;
    }

    // Check for existing appointment at same time
    const conflictCheck = await client.query(
      `SELECT id FROM appointments
       WHERE appointment_date = $1 AND appointment_time = $2 AND status != 'cancelled'`,
      [appointment_date, appointment_time]
    );

    if (conflictCheck.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'This time slot is already booked' });
    }

    // Create appointment
    const appointmentResult = await client.query(
      `INSERT INTO appointments (patient_id, service_id, appointment_date, appointment_time, notes)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [patientId, service_id || null, appointment_date, appointment_time, notes || null]
    );

    const appointment = appointmentResult.rows[0];

    // Get patient and service details for email
    const detailsResult = await client.query(`
      SELECT p.*, s.name as service_name
      FROM patients p
      LEFT JOIN appointments a ON p.id = a.patient_id
      LEFT JOIN services s ON a.service_id = s.id
      WHERE p.id = $1 AND a.id = $2
    `, [patientId, appointment.id]);

    const patient = detailsResult.rows[0];
    appointment.service_name = patient.service_name;

    // Send confirmation email
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const emailResult = await emailService.sendAppointmentConfirmation(appointment, patient);
      if (emailResult.success) {
        await client.query(
          'UPDATE appointments SET confirmation_sent = true WHERE id = $1',
          [appointment.id]
        );
      }
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Appointment booked successfully!',
      appointment: {
        ...appointment,
        patient: {
          first_name: patient.first_name,
          last_name: patient.last_name,
          email: patient.email,
        },
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error booking appointment:', error);
    res.status(500).json({ error: 'Failed to book appointment' });
  } finally {
    client.release();
  }
});

// Update appointment status
router.patch('/:id/status', [
  body('status').isIn(['pending', 'confirmed', 'completed', 'cancelled', 'no-show']),
], async (req, res) => {
  try {
    const { id } = req.params;
    const { status, user_id } = req.body;

    const result = await db.query(
      `UPDATE appointments SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Log status change
    await db.query(
      `INSERT INTO appointment_status_history (appointment_id, old_status, new_status, changed_by)
       SELECT $1, status, $2, $3 FROM appointments WHERE id = $1`,
      [id, status, user_id || null]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ error: 'Failed to update appointment status' });
  }
});

// Delete appointment
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'DELETE FROM appointments WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    res.status(500).json({ error: 'Failed to delete appointment' });
  }
});

module.exports = router;
