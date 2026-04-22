const express = require('express');
const db = require('../db');
const router = express.Router();

// Get all services
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM services WHERE is_active = true ORDER BY name'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// Get single service
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM services WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ error: 'Failed to fetch service' });
  }
});

// Create service (admin)
router.post('/', async (req, res) => {
  try {
    const { name, description, duration_minutes, price } = req.body;
    const result = await db.query(
      `INSERT INTO services (name, description, duration_minutes, price)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, description, duration_minutes, price]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ error: 'Failed to create service' });
  }
});

// Update service (admin)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, duration_minutes, price, is_active } = req.body;
    const result = await db.query(
      `UPDATE services SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        duration_minutes = COALESCE($3, duration_minutes),
        price = COALESCE($4, price),
        is_active = COALESCE($5, is_active)
       WHERE id = $6 RETURNING *`,
      [name, description, duration_minutes, price, is_active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ error: 'Failed to update service' });
  }
});

module.exports = router;
