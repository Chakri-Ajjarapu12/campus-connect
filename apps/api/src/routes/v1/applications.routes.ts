import { Router } from 'express';
import { defaultMarketplaceController } from '../../controllers/marketplace.controller';
import { requireAuth } from '../../middleware/authenticate';

const router = Router();

// My applications (Seeker)
router.get('/my-applications', requireAuth, defaultMarketplaceController.getMyApplications);

// Application details
router.get('/:id', requireAuth, defaultMarketplaceController.getApplicationDetails);

// Provider decision actions
router.post('/:id/accept', requireAuth, defaultMarketplaceController.acceptApplication);
router.post('/:id/reject', requireAuth, defaultMarketplaceController.rejectApplication);

export default router;
