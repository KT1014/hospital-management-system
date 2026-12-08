const router = require('express').Router();
const ctrl = require('../controllers/doctor.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(ctrl.listDoctors)
  .post(authorize('admin'), ctrl.createDoctor);

// must stay above "/:id" or Express will treat "me" as an id
router.patch('/me/availability', authorize('doctor'), ctrl.updateMyAvailability);

router.get('/:id', ctrl.getDoctor);
router.put('/:id', authorize('admin'), ctrl.updateDoctor);
router.get('/:id/slots', ctrl.getFreeSlots);

module.exports = router;
