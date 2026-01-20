const express = require('express');
const crypto = require('crypto');
const { pool } = require('../db');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const body = req.body;

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
      .update(body)
      .digest('hex');

    if (signature !== expected) {
      return res.status(400).json({ error: 'invalid_signature' });
    }

    const event = JSON.parse(body.toString('utf-8'));
    if (event.event !== 'payment.captured') {
      return res.json({ received: true });
    }

    const orderId = event.payload.payment.entity.order_id;
    const paymentId = event.payload.payment.entity.id;

    const orderResult = await pool.query(
      'SELECT id, user_id, subscription_plan_id FROM payment_orders WHERE razorpay_order_id = $1',
      [orderId]
    );

    if (orderResult.rows.length) {
      const order = orderResult.rows[0];
      await pool.query(
        `UPDATE payment_orders
         SET razorpay_payment_id = $1, status = $2, updated_at = now()
         WHERE id = $3`,
        [paymentId, 'paid', order.id]
      );

      await pool.query(
        `UPDATE users
         SET subscription_plan_id = $1
         WHERE id = $2`,
        [order.subscription_plan_id, order.user_id]
      );
    }

    res.json({ received: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
