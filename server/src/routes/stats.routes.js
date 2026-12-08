const router = require('express').Router();
const { getStats } = require('../controllers/stats.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), getStats);

module.exports = router;
