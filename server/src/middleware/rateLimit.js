const rateLimit = require('express-rate-limit');

// slows down password guessing on the login route
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts, try again in 15 minutes' },
});

module.exports = { loginLimiter };
