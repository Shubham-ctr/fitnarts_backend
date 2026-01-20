const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const [users, diets, workouts, yoga] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM users'),
      pool.query('SELECT COUNT(*)::int AS count FROM diets'),
      pool.query('SELECT COUNT(*)::int AS count FROM workouts'),
      pool.query('SELECT COUNT(*)::int AS count FROM yoga_poses'),
    ]);

    res.json({
      users: users.rows[0].count,
      diets: diets.rows[0].count,
      workouts: workouts.rows[0].count,
      yoga: yoga.rows[0].count,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
