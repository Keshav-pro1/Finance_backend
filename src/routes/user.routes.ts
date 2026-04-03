import { Router } from 'express';
import { getUsers, updateUserRole, updateUserStatus } from '../controllers/user.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validate.middleware';
import { updateUserRoleSchema, updateUserStatusSchema } from '../validators/user.validator';
import { Role } from '../models/User';

const router = Router();

router.use(protect);
router.use(authorize(Role.ADMIN));

router.route('/').get(getUsers);

router.route('/:id/role').put(validate(updateUserRoleSchema), updateUserRole);

router.route('/:id/status').put(validate(updateUserStatusSchema), updateUserStatus);

export default router;
