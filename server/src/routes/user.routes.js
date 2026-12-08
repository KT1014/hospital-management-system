const router = require('express').Router();
const { listUsers, setUserStatus } = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/', listUsers);
router.patch('/:id/status', setUserStatus);

module.exports = router;
