const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/diets', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM diets ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/workouts', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM workouts ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/yoga-poses', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM yoga_poses ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/subscriptions', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM subscriptions WHERE active = true ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
