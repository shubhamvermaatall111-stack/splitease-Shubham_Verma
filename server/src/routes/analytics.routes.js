import { Router } from 'express';
import { getUserOverviewController } from '../controllers/analytics.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/overview', getUserOverviewController);

export default router;
