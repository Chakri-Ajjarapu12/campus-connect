import { Router } from 'express';
import {
  defaultMarketplaceController,
  reviewSubmissionSchema,
} from '../../controllers/marketplace.controller';
import { requireAuth } from '../../middleware/authenticate';
import { validateRequest } from '../../middleware/validateRequest';

const router = Router();

// Review submission (Provider: Approve or Request Revision)
router.post(
  '/:id/review',
  requireAuth,
  validateRequest({ body: reviewSubmissionSchema }),
  defaultMarketplaceController.reviewSubmission,
);

export default router;
