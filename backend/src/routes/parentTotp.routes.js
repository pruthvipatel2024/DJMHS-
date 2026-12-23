const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const parentTotpController = require('../controllers/parentTotp.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/rbac.middleware');

// Strict rate limiting: max 10 requests per 5 minutes per IP
const parentTotpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too Many Requests',
    message: 'Too many authenticator attempts. Please wait 5 minutes and try again.',
  },
});

router.use(parentTotpLimiter);

// Admin-only onboarding/reset link generation for PARENT accounts
router.post(
  '/admin/setup-link',
  authenticate,
  authorizeRoles('ADMIN'),
  parentTotpController.adminCreateSetupLink
);

// Token-gated Parent onboarding endpoints
router.post('/setup/init', parentTotpController.initSetup);
router.post('/setup/confirm', parentTotpController.confirmSetup);

// Passwordless Parent TOTP / Recovery Code login
router.post('/login', parentTotpController.loginWithTotp);

module.exports = router;
