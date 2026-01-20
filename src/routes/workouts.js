const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM workouts ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, description, benefits, videos, dietTips } = req.body || {};
    if (!name || !description || !benefits) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const result = await pool.query(
      `INSERT INTO workouts (name, description, benefits, videos, diet_tips)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, description, benefits, JSON.stringify(videos || []), JSON.stringify(dietTips || [])]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, benefits, videos, dietTips } = req.body || {};

    const result = await pool.query(
      `UPDATE workouts
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           benefits = COALESCE($3, benefits),
           videos = COALESCE($4::jsonb, videos),
           diet_tips = COALESCE($5::jsonb, diet_tips)
       WHERE id = $6
       RETURNING *`,
      [name, description, benefits, videos ? JSON.stringify(videos) : null, dietTips ? JSON.stringify(dietTips) : null, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'workout_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM workouts WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'workout_not_found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
