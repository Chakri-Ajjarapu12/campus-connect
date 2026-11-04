import { Router } from 'express';
import { defaultHealthController } from '../../controllers/health.controller';

const router = Router();

router.get('/health', defaultHealthController.getHealth);
router.get('/ready', defaultHealthController.getReadiness);

export default router;
