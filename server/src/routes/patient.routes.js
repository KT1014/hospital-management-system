const router = require('express').Router();
const ctrl = require('../controllers/patient.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/me', authorize('patient'), ctrl.getMyProfile);
router.put('/me', authorize('patient'), ctrl.updateMyProfile);
router.get('/', authorize('admin', 'doctor'), ctrl.listPatients);

module.exports = router;
