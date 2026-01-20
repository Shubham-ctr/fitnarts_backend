const express = require('express');
const { pool } = require('../db');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM yoga_poses ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, image, benefits, videoId } = req.body || {};
    if (!name || !image || !benefits || !videoId) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const result = await pool.query(
      `INSERT INTO yoga_poses (name, image, benefits, video_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, image, benefits, videoId]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, image, benefits, videoId } = req.body || {};

    const result = await pool.query(
      `UPDATE yoga_poses
       SET name = COALESCE($1, name),
           image = COALESCE($2, image),
           benefits = COALESCE($3, benefits),
           video_id = COALESCE($4, video_id)
       WHERE id = $5
       RETURNING *`,
      [name, image, benefits, videoId, id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'pose_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM yoga_poses WHERE id = $1 RETURNING id', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'pose_not_found' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
