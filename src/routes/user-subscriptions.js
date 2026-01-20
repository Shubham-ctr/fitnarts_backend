const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { pool } = require('../db');

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

router.post('/purchase', async (req, res, next) => {
  try {
    const { planId } = req.body || {};
    if (!planId) {
      return res.status(400).json({ error: 'plan_id_required' });
    }

    const planResult = await pool.query('SELECT id, name, price FROM subscriptions WHERE id = $1 AND active = true', [planId]);
    if (!planResult.rows.length) {
      return res.status(404).json({ error: 'plan_not_found' });
    }

    const plan = planResult.rows[0];
    const amount = plan.price * 100;

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `plan_${plan.id}_${Date.now()}`,
      payment_capture: 1,
    });

    await pool.query(
      `INSERT INTO payment_orders (user_id, subscription_plan_id, amount, currency, razorpay_order_id, status)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.userId, plan.id, amount, 'INR', order.id, 'created']
    );

    res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      plan: { id: plan.id, name: plan.name, price: plan.price },
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/verify', async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'missing_fields' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ error: 'invalid_signature' });
    }

    const orderResult = await pool.query(
      'SELECT id, user_id, subscription_plan_id FROM payment_orders WHERE razorpay_order_id = $1',
      [razorpay_order_id]
    );

    if (!orderResult.rows.length) {
      return res.status(404).json({ error: 'order_not_found' });
    }

    const order = orderResult.rows[0];

    await pool.query(
      `UPDATE payment_orders
       SET razorpay_payment_id = $1, status = $2, updated_at = now()
       WHERE id = $3`,
      [razorpay_payment_id, 'paid', order.id]
    );

    await pool.query(
      `UPDATE users
       SET subscription_plan_id = $1
       WHERE id = $2`,
      [order.subscription_plan_id, order.user_id]
    );

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
