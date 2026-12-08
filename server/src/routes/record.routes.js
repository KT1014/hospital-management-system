const router = require('express').Router();
const { createRecord, listRecords } = require('../controllers/record.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', authorize('patient', 'doctor'), listRecords);
router.post('/', authorize('doctor'), createRecord);

module.exports = router;
