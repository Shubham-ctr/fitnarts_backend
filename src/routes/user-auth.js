const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const { requireUser } = require('../middleware/auth');

const router = express.Router();

router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password, contact } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length) {
      return res.status(409).json({ error: 'email_in_use' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, contact)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, contact, subscription_plan_id`,
      [name, email, passwordHash, contact || null]
    );

    const user = result.rows[0];
    const token = jwt.sign({ userId: user.id, email: user.email, role: 'user' }, process.env.JWT_SECRET || 'dev_secret', {
      expiresIn: '12h',
    });

    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const result = await pool.query('SELECT id, name, email, password_hash, contact, subscription_plan_id FROM users WHERE email = $1', [email]);
    if (!result.rows.length) {
      return res.status(401).json({ error: 'invalid_credentials' });
    }

    const user = result.rows[0];
    if (!user.password_hash) {
      return res.status(401).json({ error: 'invalid_credentials' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'invalid_credentials' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email, role: 'user' }, process.env.JWT_SECRET || 'dev_secret', {
      expiresIn: '12h',
    });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, contact: user.contact, subscription_plan_id: user.subscription_plan_id } });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireUser, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.contact, u.subscription_plan_id, s.name AS subscription
       FROM users u
       LEFT JOIN subscriptions s ON s.id = u.subscription_plan_id
       WHERE u.id = $1`,
      [req.user.userId]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
