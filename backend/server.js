const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const app = require('./app');

// Register event listeners once at server startup
require('./listeners/reminderListener');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const PORT = process.env.PORT || 5000;

/**
 * Establishes the MongoDB connection before starting the Express HTTP server.
 */
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`MediSlot server running on port ${PORT}`);
  });
}

startServer();
