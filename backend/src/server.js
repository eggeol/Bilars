import app from './app.js';
import db, { runMigrations } from './config/db.js';
import env from './config/env.js';

let server;

const startServer = async () => {
  try {
    const connection = await db.getConnection();
    await connection.ping();
    connection.release();
    await runMigrations();

    server = app.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Backend API listening on port ${env.PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

const shutdown = async () => {
  try {
    if (server) {
      server.close();
    }

    await db.end();
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error while shutting down:', error.message);
    process.exit(1);
  }
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
