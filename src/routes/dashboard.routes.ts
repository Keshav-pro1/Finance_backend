import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboard.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { Role } from '../models/User';

const router = Router();

router.use(protect);
router.use(authorize(Role.VIEWER, Role.ANALYST, Role.ADMIN));

router.get('/summary', getDashboardSummary);

export default router;
