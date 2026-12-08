const router = require('express').Router();
const ctrl = require('../controllers/appointment.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(ctrl.listAppointments)
  .post(authorize('patient'), ctrl.bookAppointment);

router.patch('/:id/status', ctrl.updateStatus);

module.exports = router;
