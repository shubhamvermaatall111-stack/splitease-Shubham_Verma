import mongoose from 'mongoose';
import { Person } from '../models/Person.js';
import { SimpleExpense } from '../models/SimpleExpense.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Case-insensitive name lookup. */
const byName = (name) => ({ name: new RegExp(`^${escapeRegex(name)}$`, 'i') });

/** GET /api/people — list all people. */
export const listPeople = asyncHandler(async (req, res) => {
  const people = await Person.find().sort({ name: 1 });
  res.json({ success: true, data: { people, count: people.length } });
});

/** POST /api/people — add a person. Duplicates are rejected. */
export const createPerson = asyncHandler(async (req, res) => {
  const { name } = req.body;

  const existing = await Person.findOne(byName(name));
  if (existing) {
    throw ApiError.badRequest(`A person named "${existing.name}" already exists`);
  }

  const person = await Person.create({ name });
  res.status(201).json({ success: true, data: { person } });
});

/** DELETE /api/people/:id — remove a person and all of their expenses. */
export const deletePerson = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw ApiError.notFound('Person not found');

  const person = await Person.findById(id);
  if (!person) throw ApiError.notFound('Person not found');

  // Cascade: drop every expense paid by this person.
  const { deletedCount } = await SimpleExpense.deleteMany(byName(person.name));
  await person.deleteOne();

  res.json({
    success: true,
    data: {
      message: 'Person and their expenses deleted',
      id: String(person._id),
      expensesDeleted: deletedCount,
    },
  });
});
