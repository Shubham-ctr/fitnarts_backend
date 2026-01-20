const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.contact, u.streak, u.badges,
              u.subscription_plan_id, s.name AS subscription
       FROM users u
       LEFT JOIN subscriptions s ON s.id = u.subscription_plan_id
       ORDER BY u.created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, email, contact, subscription_plan_id } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: 'name_and_email_required' });
    }

    const result = await pool.query(
      `INSERT INTO users (name, email, contact, subscription_plan_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, contact, subscription_plan_id`,
      [name, email, contact || null, subscription_plan_id || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, contact, subscription_plan_id, streak, badges } = req.body || {};

    const result = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           contact = COALESCE($3, contact),
           subscription_plan_id = COALESCE($4, subscription_plan_id),
           streak = COALESCE($5, streak),
           badges = COALESCE($6::jsonb, badges)
       WHERE id = $7
       RETURNING id, name, email, contact, subscription_plan_id, streak, badges`,
      [name, email, contact, subscription_plan_id, streak, badges ? JSON.stringify(badges) : null, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'user_not_found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
