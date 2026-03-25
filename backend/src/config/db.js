import mysql from 'mysql2/promise';
import env from './env.js';
import { DEFAULT_POST_LANE, POST_LANES } from '../constants/postLanes.js';

const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: env.DB_CONNECTION_LIMIT,
  queueLimit: 0
});

export const runMigrations = async () => {
  const laneEnumSql = POST_LANES.map((lane) => `'${lane}'`).join(', ');
  const [columns] = await pool.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'posts' AND COLUMN_NAME = 'lane'`,
    [env.DB_NAME]
  );

  if (!columns.length) {
    await pool.query(
      `ALTER TABLE posts
       ADD COLUMN lane ENUM(${laneEnumSql}) NOT NULL DEFAULT '${DEFAULT_POST_LANE}' AFTER content`
    );
  }
};

export default pool;
