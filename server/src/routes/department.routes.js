const router = require('express').Router();
const ctrl = require('../controllers/department.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(ctrl.listDepartments)
  .post(authorize('admin'), ctrl.createDepartment);

router.route('/:id')
  .put(authorize('admin'), ctrl.updateDepartment)
  .delete(authorize('admin'), ctrl.deleteDepartment);

module.exports = router;
