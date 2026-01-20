const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT u.id AS user_id, u.name, u.email, u.streak,
              uc.challenge_id, uc.duration, uc.completed_days, uc.status
       FROM user_challenges uc
       JOIN users u ON u.id = uc.user_id
       ORDER BY u.created_at DESC`
    );

    const usersMap = new Map();

    result.rows.forEach(row => {
      if (!usersMap.has(row.user_id)) {
        usersMap.set(row.user_id, {
          id: row.user_id,
          name: row.name,
          email: row.email,
          streak: row.streak,
          activeChallenges: [],
        });
      }

      usersMap.get(row.user_id).activeChallenges.push({
        challengeId: row.challenge_id,
        duration: row.duration,
        completedDays: row.completed_days || [],
        status: row.status,
      });
    });

    res.json(Array.from(usersMap.values()));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
