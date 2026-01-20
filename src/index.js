const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { pool } = require('./db');
const { requireAdmin, requireUser } = require('./middleware/auth');

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

const origins = (process.env.CORS_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);

app.use(cors({
  origin: origins.length ? origins : true,
  credentials: true,
}));

app.use('/api/webhooks/razorpay', express.raw({ type: 'application/json' }), require('./routes/razorpay-webhook'));

app.use(express.json({ limit: '2mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'db_unreachable' });
  }
});

app.use('/api/admin', require('./routes/auth'));
app.use('/api/auth', require('./routes/user-auth'));
app.use('/api/public', require('./routes/public'));
app.use('/api/subscriptions', requireUser, require('./routes/user-subscriptions'));

app.use('/api/admin/users', requireAdmin, require('./routes/users'));
app.use('/api/admin/subscriptions', requireAdmin, require('./routes/subscriptions'));
app.use('/api/admin/diets', requireAdmin, require('./routes/diets'));
app.use('/api/admin/workouts', requireAdmin, require('./routes/workouts'));
app.use('/api/admin/yoga-poses', requireAdmin, require('./routes/yoga'));
app.use('/api/admin/gallery', requireAdmin, require('./routes/gallery'));
app.use('/api/admin/messages', requireAdmin, require('./routes/messages'));
app.use('/api/admin/challenges', requireAdmin, require('./routes/challenges'));
app.use('/api/admin/diet-plans', requireAdmin, require('./routes/diet-plans'));
app.use('/api/admin/workout-plans', requireAdmin, require('./routes/workout-plans'));
app.use('/api/admin/challenge-progress', requireAdmin, require('./routes/challenge-progress'));
app.use('/api/admin/stats', requireAdmin, require('./routes/stats'));

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'server_error' });
});

app.listen(port, () => {
  console.log(`Admin API running on port ${port}`);
});
