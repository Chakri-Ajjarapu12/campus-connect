import { Router } from 'express';
import { UserRole } from '@campusconnect/shared';
import { requireAuth, requireRole } from '../../middleware/authenticate';
import { defaultFinancialController } from '../../controllers/financial.controller';

const router = Router();

// Seeker endpoints
router.get('/seeker/earnings', requireAuth, defaultFinancialController.getSeekerEarnings);

// Provider endpoints
router.get('/provider/escrow', requireAuth, defaultFinancialController.getProviderEscrow);

// User transaction ledger
router.get('/transactions', requireAuth, defaultFinancialController.getUserTransactions);

// Escrow management
router.post('/escrow/reserve', requireAuth, defaultFinancialController.reserveEscrow);
router.post('/escrow/release', requireAuth, defaultFinancialController.releaseEscrow);
router.post('/escrow/refund', requireAuth, defaultFinancialController.refundEscrow);

// Payouts
router.post('/payouts', requireAuth, defaultFinancialController.requestPayout);
router.get('/payouts', requireAuth, defaultFinancialController.listPayouts);

// Payment intents (gateway abstraction)
router.post('/payment-intents', requireAuth, defaultFinancialController.createPaymentIntent);

// Inbound payment webhooks
router.post('/webhooks/:provider', defaultFinancialController.handleWebhook);

// Admin financial audit and reconciliation
router.get(
  '/reconciliation',
  requireAuth,
  requireRole(UserRole.ADMIN),
  defaultFinancialController.getReconciliation,
);

export default router;
