const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetable.controller');
const { authenticateAny } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/rbac.middleware');

router.use(authenticateAny);

router.get('/', authorizeRoles('ADMIN', 'TEACHER', 'PARENT'), timetableController.getTimetable);
router.post('/slot', authorizeRoles('ADMIN'), timetableController.setTimetableSlot);
router.delete('/slot/:id', authorizeRoles('ADMIN'), timetableController.deleteTimetableSlot);
router.delete('/clear-division/:divisionId', authorizeRoles('ADMIN'), timetableController.clearDivisionTimetable);
router.delete('/clear-all', authorizeRoles('ADMIN'), timetableController.clearAllTimetable);
router.delete('/clear-staff/:staffId', authorizeRoles('ADMIN'), timetableController.clearStaffTimetable);

// Automatic Timetable Draft Generator Endpoints
router.post('/generate-draft', authorizeRoles('ADMIN'), timetableController.handleGenerateDraft);
router.put('/update-draft-slot', authorizeRoles('ADMIN'), timetableController.handleUpdateDraftSlot);
router.post('/approve-draft', authorizeRoles('ADMIN'), timetableController.handleApproveDraft);

module.exports = router;
