const express = require('express');
const router = express.Router();
const feeController = require('../controllers/fee.controller');
const { authenticateAny } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/rbac.middleware');

router.use(authenticateAny);

router.get('/installments', authorizeRoles('ADMIN', 'TEACHER', 'PARENT'), feeController.getFeeInstallments);
router.get('/export', authorizeRoles('ADMIN', 'TEACHER'), feeController.exportFeesToExcel);
router.post('/collect', authorizeRoles('ADMIN'), feeController.collectFeePayment);
router.post('/remind-defaulters', authorizeRoles('ADMIN'), feeController.notifyDefaulters);
router.get('/receipt/pdf', authorizeRoles('ADMIN', 'TEACHER', 'PARENT'), feeController.downloadFeeReceiptPdf);

module.exports = router;
