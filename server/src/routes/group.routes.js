import { Router } from 'express';
import {
  listGroups,
  createGroup,
  deleteGroup,
  listGroupExpenses,
  createGroupExpense,
  updateGroupExpense,
  deleteGroupExpense,
} from '../controllers/group.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import {
  createGroupSchema,
  createGroupExpenseSchema,
  updateGroupExpenseSchema,
} from '../validators/group.validator.js';

const router = Router();

// Every group and expense route requires a valid token.
router.use(requireAuth);

// --- Groups ----------------------------------------------------------------
router.route('/').get(listGroups).post(validate(createGroupSchema), createGroup);
router.route('/:id').delete(deleteGroup);

// --- Expenses (nested under a group) ---------------------------------------
router
  .route('/:id/expenses')
  .get(listGroupExpenses)
  .post(validate(createGroupExpenseSchema), createGroupExpense);
router
  .route('/:id/expenses/:expenseId')
  .put(validate(updateGroupExpenseSchema), updateGroupExpense)
  .delete(deleteGroupExpense);

export default router;
