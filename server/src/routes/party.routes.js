import { Router } from 'express';
import {
  listParties,
  createParty,
  getParty,
  updateParty,
  deleteParty,
} from '../controllers/party.controller.js';
import {
  listParticipants,
  createParticipant,
  updateParticipant,
  deleteParticipant,
} from '../controllers/participant.controller.js';
import {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from '../controllers/expense.controller.js';
import {
  listSettlements,
  createSettlement,
  updateSettlement,
  deleteSettlement,
} from '../controllers/settlement.controller.js';
import { getPartyAnalytics } from '../controllers/analytics.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { createPartySchema, updatePartySchema } from '../validators/party.validator.js';
import {
  createParticipantSchema,
  updateParticipantSchema,
} from '../validators/participant.validator.js';
import { createExpenseSchema, updateExpenseSchema } from '../validators/expense.validator.js';
import {
  createSettlementSchema,
  updateSettlementSchema,
} from '../validators/settlement.validator.js';

const router = Router();

// Every party route requires authentication.
router.use(requireAuth);

// --- Parties ---------------------------------------------------------------
router.route('/').get(listParties).post(validate(createPartySchema), createParty);
router
  .route('/:partyId')
  .get(getParty)
  .patch(validate(updatePartySchema), updateParty)
  .delete(deleteParty);

// --- Participants ----------------------------------------------------------
router
  .route('/:partyId/participants')
  .get(listParticipants)
  .post(validate(createParticipantSchema), createParticipant);
router
  .route('/:partyId/participants/:participantId')
  .patch(validate(updateParticipantSchema), updateParticipant)
  .delete(deleteParticipant);

// --- Expenses --------------------------------------------------------------
router
  .route('/:partyId/expenses')
  .get(listExpenses)
  .post(validate(createExpenseSchema), createExpense);
router
  .route('/:partyId/expenses/:expenseId')
  .patch(validate(updateExpenseSchema), updateExpense)
  .delete(deleteExpense);

// --- Settlements -----------------------------------------------------------
router
  .route('/:partyId/settlements')
  .get(listSettlements)
  .post(validate(createSettlementSchema), createSettlement);
router
  .route('/:partyId/settlements/:settlementId')
  .patch(validate(updateSettlementSchema), updateSettlement)
  .delete(deleteSettlement);

// --- Analytics -------------------------------------------------------------
router.get('/:partyId/analytics', getPartyAnalytics);

export default router;
