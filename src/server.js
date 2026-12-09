const env = require('./config/env');
const initDb = require('./db/init');
const app = require('./app');

async function startServer() {
  try {
    await initDb();
    app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();