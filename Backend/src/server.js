// server.js: Entry point that loads root .env, connects Master DB, and starts Express. Written by Arun.
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});
const app = require('./app');
const { connectMasterDb } = require('./config/masterDb');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to the master database before starting the server
    await connectMasterDb();

    app.listen(PORT, () => {
      console.log(`TenantOS server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
