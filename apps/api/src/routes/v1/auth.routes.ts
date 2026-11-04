import { Router } from 'express';
import {
  defaultAuthController,
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  selectRoleSchema,
} from '../../controllers/auth.controller';
import { validateRequest } from '../../middleware/validateRequest';
import { requireAuth } from '../../middleware/authenticate';
import { authRateLimiter } from '../../middleware/rateLimiter';
import { validateOrigin } from '../../middleware/validateOrigin';

const router = Router();

// Public authentication endpoints with rate limiting
router.post(
  '/register',
  authRateLimiter,
  validateRequest({ body: registerSchema }),
  defaultAuthController.register,
);
router.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: loginSchema }),
  defaultAuthController.login,
);
router.post('/refresh', validateOrigin, defaultAuthController.refreshToken);
router.post('/logout', validateOrigin, defaultAuthController.logout);

// Email verification endpoints
router.post(
  '/verify-email',
  validateRequest({ body: verifyEmailSchema }),
  defaultAuthController.verifyEmail,
);
router.post(
  '/resend-verification',
  authRateLimiter,
  validateRequest({ body: resendVerificationSchema }),
  defaultAuthController.resendVerification,
);

// Password recovery endpoints
router.post(
  '/forgot-password',
  authRateLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  defaultAuthController.forgotPassword,
);
router.post(
  '/reset-password',
  authRateLimiter,
  validateRequest({ body: resetPasswordSchema }),
  defaultAuthController.resetPassword,
);

// Authenticated session endpoints
router.get('/me', requireAuth, defaultAuthController.getCurrentUser);
router.post(
  '/select-role',
  requireAuth,
  validateRequest({ body: selectRoleSchema }),
  defaultAuthController.selectRole,
);

export default router;
