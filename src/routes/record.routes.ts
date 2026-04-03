import { Router } from 'express';
import { getRecords, getRecordById, createRecord, updateRecord, deleteRecord } from '../controllers/record.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createRecordSchema, updateRecordSchema, recordIdParamSchema } from '../validators/record.validator';
import { Role } from '../models/User';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(authorize(Role.ANALYST, Role.ADMIN), getRecords)
  .post(authorize(Role.ADMIN), validate(createRecordSchema), createRecord);

router
  .route('/:id')
  .get(authorize(Role.ANALYST, Role.ADMIN), validate(recordIdParamSchema), getRecordById)
  .put(authorize(Role.ADMIN), validate(updateRecordSchema), updateRecord)
  .delete(authorize(Role.ADMIN), validate(recordIdParamSchema), deleteRecord);

export default router;
