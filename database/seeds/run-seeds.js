import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function runSeeds() {
  const client = await pool.connect();

  try {
    console.log('Starting database seeding...');

    // Generate hashed password for demo users
    const hashedPassword = await bcrypt.hash('password123', 10);
    console.log('Generated password hash for demo users (password: password123)');

    // Read and modify seed SQL to include actual hashed password
    let seedSQL = readFileSync(
      join(__dirname, 'seed-data.sql'),
      'utf-8'
    );

    // Replace placeholder with actual hashed password
    seedSQL = seedSQL.replace(/\$2b\$10\$YourHashedPasswordHere/g, hashedPassword);

    await client.query(seedSQL);

    console.log('✓ Seeding completed successfully!');
    console.log('\nDemo Users:');
    console.log('- Username: admin, Password: password123, Role: Admin');
    console.log('- Username: manager1, Password: password123, Role: Manager');
    console.log('- Username: staff1, Password: password123, Role: Staff');
    console.log('- Username: multiRole, Password: password123, Roles: Manager & Staff');
  } catch (error) {
    console.error('✗ Seeding failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

runSeeds();
