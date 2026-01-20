const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM challenges ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, category, description, durations, difficulty, image } = req.body || {};
    if (!title || !category || !description || !durations || !difficulty || !image) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const result = await pool.query(
      `INSERT INTO challenges (title, category, description, durations, difficulty, image)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, category, description, durations, difficulty, image]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, category, description, durations, difficulty, image } = req.body || {};

    const result = await pool.query(
      `UPDATE challenges
       SET title = COALESCE($1, title),
           category = COALESCE($2, category),
           description = COALESCE($3, description),
           durations = COALESCE($4, durations),
           difficulty = COALESCE($5, difficulty),
           image = COALESCE($6, image)
       WHERE id = $7
       RETURNING *`,
      [title, category, description, durations, difficulty, image, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'challenge_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM challenges WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'challenge_not_found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
