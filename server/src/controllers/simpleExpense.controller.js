import mongoose from 'mongoose';
import { SimpleExpense } from '../models/SimpleExpense.js';
import { Person } from '../models/Person.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Resolve a `paidBy` name to an existing person (case-insensitive). */
async function resolvePerson(name) {
  const person = await Person.findOne({
    name: new RegExp(`^${escapeRegex(name)}$`, 'i'),
  });
  if (!person) {
    throw ApiError.badRequest(`Unknown person "${name}". Add them to /api/people first.`);
  }
  return person;
}

/** GET /api/expenses — list all expenses, newest first. */
export const listExpenses = asyncHandler(async (req, res) => {
  const expenses = await SimpleExpense.find().sort({ date: -1, _id: -1 });
  res.json({ success: true, data: { expenses, count: expenses.length } });
});

/** POST /api/expenses — add an expense. Body: { description, amount, paidBy }. */
export const createExpense = asyncHandler(async (req, res) => {
  const { description, amount, paidBy, date } = req.body;
  const person = await resolvePerson(paidBy);

  const expense = await SimpleExpense.create({
    description,
    amount,
    paidBy: person.name,
    date: date || new Date(),
  });

  res.status(201).json({ success: true, data: { expense } });
});

/** PUT /api/expenses/:id — edit an expense. */
export const updateExpense = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound('Expense not found');

  const expense = await SimpleExpense.findById(id);
  if (!expense) throw ApiError.notFound('Expense not found');

  const { description, amount, paidBy, date } = req.body;

  if (paidBy !== undefined) {
    const person = await resolvePerson(paidBy);
    expense.paidBy = person.name;
  }
  if (description !== undefined) expense.description = description;
  if (amount !== undefined) expense.amount = amount;
  if (date !== undefined) expense.date = date;

  await expense.save();
  res.json({ success: true, data: { expense } });
});

/** DELETE /api/expenses/:id — delete an expense. */
export const deleteExpense = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound('Expense not found');

  const expense = await SimpleExpense.findByIdAndDelete(id);
  if (!expense) throw ApiError.notFound('Expense not found');

  res.json({ success: true, data: { message: 'Expense deleted', id: String(expense._id) } });
});
