const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const {
  registerSchema,
  loginSchema,
  demoLoginSchema,
  emailOnlySchema,
  refreshSchema,
  updateProfileSchema,
  changePasswordSchema,
} = require('../validators/auth.validator');

// Public routes
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  authController.login
);

router.post(
  '/demo',
  authLimiter,
  validate(demoLoginSchema),
  authController.demoLogin
);

router.post(
  '/resend-confirmation',
  authLimiter,
  validate(emailOnlySchema),
  authController.resendConfirmation
);

router.post(
  '/forgot-password',
  authLimiter,
  validate(emailOnlySchema),
  authController.forgotPassword
);

router.post(
  '/refresh',
  validate(refreshSchema),
  authController.refreshToken
);

// Protected routes (require valid Supabase JWT)
router.post('/logout', auth, authController.logout);
router.get('/me', auth, authController.getMe);
router.put('/profile', auth, validate(updateProfileSchema), authController.updateProfile);
router.put('/password', auth, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
