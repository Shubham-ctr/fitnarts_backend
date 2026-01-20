const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM subscriptions ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, price, features, active } = req.body || {};
    if (!name || price === undefined) {
      return res.status(400).json({ error: 'name_and_price_required' });
    }

    const result = await pool.query(
      `INSERT INTO subscriptions (name, price, features, active)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, price, JSON.stringify(features || []), active !== undefined ? active : true]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, price, features, active } = req.body || {};

    const result = await pool.query(
      `UPDATE subscriptions
       SET name = COALESCE($1, name),
           price = COALESCE($2, price),
           features = COALESCE($3::jsonb, features),
           active = COALESCE($4, active)
       WHERE id = $5
       RETURNING *`,
      [name, price, features ? JSON.stringify(features) : null, active, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'subscription_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM subscriptions WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'subscription_not_found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
