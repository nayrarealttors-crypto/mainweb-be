/**
 * Run once to create the initial admin user:
 *   node scripts/seed-admin.js
 *
 * Reads ADMIN_USERNAME and ADMIN_PASSWORD from .env
 */
require('dotenv').config();
const bcrypt   = require('bcryptjs');
const { pool } = require('../db');

async function seed() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'shobha@admin123';

  const hash = await bcrypt.hash(password, 12);

  await pool.query(
    `INSERT INTO admin_users (username, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [username, hash]
  );

  console.log(`Admin user "${username}" seeded successfully.`);
  await pool.end();
}

seed().catch((err) => { console.error(err); process.exit(1); });
