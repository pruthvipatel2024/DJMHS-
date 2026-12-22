const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendance.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/rbac.middleware');

router.use(authenticate);

router.get('/division', authorizeRoles('ADMIN', 'TEACHER'), attendanceController.getAttendanceByDivision);
router.get('/export', authorizeRoles('ADMIN', 'TEACHER'), attendanceController.exportAttendanceToExcel);
router.post('/mark', authorizeRoles('ADMIN', 'TEACHER'), attendanceController.markAttendance);
router.get('/report', authorizeRoles('ADMIN', 'TEACHER'), attendanceController.getAttendanceReport);
router.get('/staff', authorizeRoles('ADMIN'), attendanceController.getStaffAttendance);
router.post('/staff', authorizeRoles('ADMIN'), attendanceController.markStaffAttendance);

module.exports = router;
