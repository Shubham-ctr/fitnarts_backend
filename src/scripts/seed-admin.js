const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { pool } = require('../db');

dotenv.config();

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD are required');
    process.exit(1);
  }

  const existing = await pool.query('SELECT id FROM admins WHERE email = $1', [email]);
  if (existing.rows.length) {
    console.log('Admin already exists');
    process.exit(0);
  }

  const hash = await bcrypt.hash(password, 10);
  await pool.query('INSERT INTO admins (email, password_hash) VALUES ($1, $2)', [email, hash]);
  console.log('Admin created');
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
