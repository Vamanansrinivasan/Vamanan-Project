import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
const ssl = process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined;

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'smartstock_db';

async function initDatabase() {
  let connection;
  try {
    if (connectionUrl) {
      console.log('Connecting to MySQL via DATABASE_URL/MYSQL_URL...');
      connection = await mysql.createConnection({
        uri: connectionUrl,
        ssl,
        multipleStatements: true
      });
    } else {
      console.log(`Connecting to MySQL at ${DB_HOST}:${DB_PORT} as ${DB_USER}...`);
      connection = await mysql.createConnection({
        host: DB_HOST,
        port: DB_PORT,
        user: DB_USER,
        password: DB_PASSWORD,
        ssl,
        multipleStatements: true
      });

      await connection.query(
        `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
      );
      await connection.query(`USE \`${DB_NAME}\`;`);
      console.log(`Database "${DB_NAME}" is ready.`);
    }

    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await connection.query(schemaSql);
    console.log('Schema applied successfully.');

    const [[{ count: ingredientCount }]] = await connection.query(
      'SELECT COUNT(*) AS count FROM ingredients'
    );

    if (ingredientCount === 0) {
      const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
      await connection.query(seedSql);
      console.log('Seed data inserted successfully.');
    } else {
      console.log(`Skipping seed: database already contains ${ingredientCount} ingredients.`);
    }

    console.log('MySQL initialization complete!');
  } catch (err) {
    console.error('Database initialization failed:', err.message);
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}

initDatabase();
