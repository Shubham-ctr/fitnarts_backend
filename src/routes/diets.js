const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM diets ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, calories, protein, carbs, fats, benefits, image, category } = req.body || {};
    if (!name || calories === undefined || protein === undefined || carbs === undefined || fats === undefined || !benefits || !image || !category) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const result = await pool.query(
      `INSERT INTO diets (name, calories, protein, carbs, fats, benefits, image, category)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, calories, protein, carbs, fats, benefits, image, category]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, calories, protein, carbs, fats, benefits, image, category } = req.body || {};

    const result = await pool.query(
      `UPDATE diets
       SET name = COALESCE($1, name),
           calories = COALESCE($2, calories),
           protein = COALESCE($3, protein),
           carbs = COALESCE($4, carbs),
           fats = COALESCE($5, fats),
           benefits = COALESCE($6, benefits),
           image = COALESCE($7, image),
           category = COALESCE($8, category)
       WHERE id = $9
       RETURNING *`,
      [name, calories, protein, carbs, fats, benefits, image, category, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'diet_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM diets WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'diet_not_found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
