const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM diet_plans ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, type, description, duration, meals, totalCalories, totalProtein, totalCarbs, totalFats } = req.body || {};
    if (!name || !type || !description || !duration) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const result = await pool.query(
      `INSERT INTO diet_plans (name, type, description, duration, meals, total_calories, total_protein, total_carbs, total_fats)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [name, type, description, duration, JSON.stringify(meals || []), totalCalories || 0, totalProtein || 0, totalCarbs || 0, totalFats || 0]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, description, duration, meals, totalCalories, totalProtein, totalCarbs, totalFats } = req.body || {};

    const result = await pool.query(
      `UPDATE diet_plans
       SET name = COALESCE($1, name),
           type = COALESCE($2, type),
           description = COALESCE($3, description),
           duration = COALESCE($4, duration),
           meals = COALESCE($5::jsonb, meals),
           total_calories = COALESCE($6, total_calories),
           total_protein = COALESCE($7, total_protein),
           total_carbs = COALESCE($8, total_carbs),
           total_fats = COALESCE($9, total_fats)
       WHERE id = $10
       RETURNING *`,
      [name, type, description, duration, meals ? JSON.stringify(meals) : null, totalCalories, totalProtein, totalCarbs, totalFats, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'diet_plan_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM diet_plans WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'diet_plan_not_found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
