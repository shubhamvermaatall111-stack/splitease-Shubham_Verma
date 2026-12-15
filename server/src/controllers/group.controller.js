import mongoose from 'mongoose';
import { Group } from '../models/Group.js';
import { GroupExpense } from '../models/GroupExpense.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Load a group that belongs to the requesting user.
 * A missing group and someone else's group both return 404, so a user cannot
 * even tell that another user's group exists.
 */
async function findOwnedGroup(groupId, userId) {
  if (!mongoose.isValidObjectId(groupId)) {
    throw ApiError.notFound('Group not found');
  }
  const group = await Group.findOne({ _id: groupId, owner: userId });
  if (!group) {
    throw ApiError.notFound('Group not found');
  }
  return group;
}

/** `paidBy` must be one of the group's members (case-insensitive). */
function assertMember(group, paidBy) {
  const name = String(paidBy).trim().toLowerCase();
  const isMember = group.members.some((member) => member.toLowerCase() === name);
  if (!isMember) {
    throw ApiError.badRequest(`paidBy "${paidBy}" is not a member of this group`);
  }
}

/** GET /api/groups */
export const listGroups = asyncHandler(async (req, res) => {
  const groups = await Group.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: { groups, count: groups.length } });
});

/** POST /api/groups */
export const createGroup = asyncHandler(async (req, res) => {
  const { name, members } = req.body;
  const group = await Group.create({ name, members, owner: req.user._id });
  res.status(201).json({ success: true, data: { group } });
});

/** DELETE /api/groups/:id — removes the group and all of its expenses. */
export const deleteGroup = asyncHandler(async (req, res) => {
  const group = await findOwnedGroup(req.params.id, req.user._id);

  await GroupExpense.deleteMany({ group: group._id });
  await group.deleteOne();

  res.json({ success: true, data: { message: 'Group deleted', id: String(group._id) } });
});

/** GET /api/groups/:id/expenses */
export const listGroupExpenses = asyncHandler(async (req, res) => {
  const group = await findOwnedGroup(req.params.id, req.user._id);

  const expenses = await GroupExpense.find({ group: group._id }).sort({ date: -1, _id: -1 });
  res.json({ success: true, data: { expenses, count: expenses.length } });
});

/** POST /api/groups/:id/expenses */
export const createGroupExpense = asyncHandler(async (req, res) => {
  const group = await findOwnedGroup(req.params.id, req.user._id);
  const { description, amount, paidBy, date } = req.body;

  assertMember(group, paidBy);

  const expense = await GroupExpense.create({
    group: group._id,
    description,
    amount,
    paidBy: paidBy.trim(),
    date: date || new Date(),
  });

  res.status(201).json({ success: true, data: { expense } });
});

/** PUT /api/groups/:id/expenses/:expenseId */
export const updateGroupExpense = asyncHandler(async (req, res) => {
  const group = await findOwnedGroup(req.params.id, req.user._id);
  const { expenseId } = req.params;

  if (!mongoose.isValidObjectId(expenseId)) {
    throw ApiError.notFound('Expense not found');
  }

  const expense = await GroupExpense.findOne({ _id: expenseId, group: group._id });
  if (!expense) {
    throw ApiError.notFound('Expense not found');
  }

  const { description, amount, paidBy, date } = req.body;

  if (paidBy !== undefined) {
    assertMember(group, paidBy);
    expense.paidBy = paidBy.trim();
  }
  if (description !== undefined) expense.description = description;
  if (amount !== undefined) expense.amount = amount;
  if (date !== undefined) expense.date = date;

  await expense.save();
  res.json({ success: true, data: { expense } });
});

/** DELETE /api/groups/:id/expenses/:expenseId */
export const deleteGroupExpense = asyncHandler(async (req, res) => {
  const group = await findOwnedGroup(req.params.id, req.user._id);
  const { expenseId } = req.params;

  if (!mongoose.isValidObjectId(expenseId)) {
    throw ApiError.notFound('Expense not found');
  }

  const expense = await GroupExpense.findOneAndDelete({ _id: expenseId, group: group._id });
  if (!expense) {
    throw ApiError.notFound('Expense not found');
  }

  res.json({ success: true, data: { message: 'Expense deleted', id: String(expense._id) } });
});
