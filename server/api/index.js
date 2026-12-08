require('dotenv').config();
const mongoose = require('mongoose');
const app = require('../src/app');

// On Vercel each request runs as a function call, so the DB connection
// is created once and reused while the function stays warm.
let connecting = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!connecting) {
    connecting = mongoose.connect(process.env.MONGO_URI).catch((err) => {
      connecting = null;
      throw err;
    });
  }
  await connecting;
}

module.exports = async (req, res) => {
  await connectDB();
  return app(req, res);
};