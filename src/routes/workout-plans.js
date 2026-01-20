const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM workout_plans ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, type, duration, description, exercises, schedule } = req.body || {};
    if (!name || !type || !duration || !description) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const result = await pool.query(
      `INSERT INTO workout_plans (name, type, duration, description, exercises, schedule)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, type, duration, description, JSON.stringify(exercises || []), JSON.stringify(schedule || [])]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, duration, description, exercises, schedule } = req.body || {};

    const result = await pool.query(
      `UPDATE workout_plans
       SET name = COALESCE($1, name),
           type = COALESCE($2, type),
           duration = COALESCE($3, duration),
           description = COALESCE($4, description),
           exercises = COALESCE($5::jsonb, exercises),
           schedule = COALESCE($6::jsonb, schedule)
       WHERE id = $7
       RETURNING *`,
      [name, type, duration, description, exercises ? JSON.stringify(exercises) : null, schedule ? JSON.stringify(schedule) : null, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'workout_plan_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM workout_plans WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'workout_plan_not_found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
