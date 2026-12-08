const router = require('express').Router();
const { register, login, me } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimit');

router.post('/register', register);
router.post('/login', loginLimiter, login);
router.get('/me', protect, me);

module.exports = router;
