import { Router } from 'express';
import {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from '../controllers/simpleExpense.controller.js';
import { validate } from '../middleware/validate.js';
import {
  createSimpleExpenseSchema,
  updateSimpleExpenseSchema,
} from '../validators/simpleExpense.validator.js';

const router = Router();

// Week 2 expenses API (no auth — testable directly in Postman).
router.route('/').get(listExpenses).post(validate(createSimpleExpenseSchema), createExpense);
router
  .route('/:id')
  .put(validate(updateSimpleExpenseSchema), updateExpense)
  .delete(deleteExpense);

export default router;
