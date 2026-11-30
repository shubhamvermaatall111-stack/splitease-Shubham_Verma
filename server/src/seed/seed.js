/**
 * Seed the connected database with a realistic birthday-party demo.
 *
 *   npm run seed          (from /server)
 *
 * Requires MONGODB_URI (or ENABLE_MEMORY_DB=true, though an in-memory DB is
 * discarded on exit so it is only useful for a quick smoke test).
 */
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Party } from '../models/Party.js';
import { Participant } from '../models/Participant.js';
import { Expense } from '../models/Expense.js';
import { Settlement } from '../models/Settlement.js';
import { buildSplits } from '../services/split.service.js';

const DEMO_EMAIL = 'demo@splitease.app';
const DEMO_PASSWORD = 'demo1234';

async function seed() {
  await connectDB();

  // --- Demo account ---------------------------------------------------------
  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    user = new User({ name: 'Shubham Verma', email: DEMO_EMAIL, defaultCurrency: 'INR' });
    await user.setPassword(DEMO_PASSWORD);
    await user.save();
    console.log(`[seed] Created demo user ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } else {
    console.log(`[seed] Reusing existing demo user ${DEMO_EMAIL}`);
  }

  // Reset this user's parties so the seed is repeatable.
  const oldParties = await Party.find({ createdBy: user._id }).select('_id');
  const oldIds = oldParties.map((p) => p._id);
  if (oldIds.length) {
    await Promise.all([
      Participant.deleteMany({ party: { $in: oldIds } }),
      Expense.deleteMany({ party: { $in: oldIds } }),
      Settlement.deleteMany({ party: { $in: oldIds } }),
      Party.deleteMany({ _id: { $in: oldIds } }),
    ]);
  }

  // --- Party ----------------------------------------------------------------
  const party = await Party.create({
    title: "Aarav's 10th Birthday Bash",
    theme: 'Birthday Party',
    description: 'A super-fun space-themed birthday party. Let us split everything fairly!',
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 12),
    currency: 'INR',
    status: 'active',
    coverColor: 'violet',
    createdBy: user._id,
    memberIds: [user._id],
  });

  const names = [
    { name: user.name, role: 'host', status: 'confirmed', avatarColor: 'violet', user: user._id, email: user.email },
    { name: 'Priya Sharma', role: 'guest', status: 'confirmed', avatarColor: 'pink', email: 'priya@example.com' },
    { name: 'Rohan Mehta', role: 'guest', status: 'confirmed', avatarColor: 'sky', email: 'rohan@example.com' },
    { name: 'Ananya Iyer', role: 'guest', status: 'invited', avatarColor: 'amber', email: 'ananya@example.com' },
    { name: 'Kabir Singh', role: 'guest', status: 'confirmed', avatarColor: 'emerald', email: 'kabir@example.com' },
  ];

  const participants = await Participant.insertMany(
    names.map((p) => ({ ...p, party: party._id }))
  );
  const byName = Object.fromEntries(participants.map((p) => [p.name, p]));

  const allIds = participants.map((p) => p._id);

  // --- Expenses -------------------------------------------------------------
  const expenseDefs = [
    { title: 'Chocolate Truffle Cake', category: 'cake', amountMinor: 250000, paidBy: byName['Priya Sharma']._id },
    { title: 'Party Food & Snacks', category: 'food', amountMinor: 600000, paidBy: byName['Rohan Mehta']._id },
    { title: 'Balloons & Decorations', category: 'decorations', amountMinor: 320000, paidBy: user._id },
    { title: 'Birthday Gift', category: 'gifts', amountMinor: 150000, paidBy: byName['Ananya Iyer']._id },
    { title: 'Soft Drinks & Juice', category: 'drinks', amountMinor: 240000, paidBy: byName['Kabir Singh']._id },
    { title: 'DJ & Games', category: 'entertainment', amountMinor: 400000, paidBy: user._id },
  ];

  for (const [index, def] of expenseDefs.entries()) {
    const splits = buildSplits({
      amountMinor: def.amountMinor,
      splitType: 'equal',
      participantIds: allIds,
    });
    await Expense.create({
      party: party._id,
      title: def.title,
      category: def.category,
      amountMinor: def.amountMinor,
      currency: 'INR',
      paidBy: def.paidBy,
      splitType: 'equal',
      splits,
      date: new Date(Date.now() - (expenseDefs.length - index) * 1000 * 60 * 60 * 24),
      notes: '',
      createdBy: user._id,
    });
  }

  // --- One recorded settlement ---------------------------------------------
  await Settlement.create({
    party: party._id,
    fromParticipant: byName['Kabir Singh']._id,
    toParticipant: user._id,
    amountMinor: 50000,
    currency: 'INR',
    method: 'upi',
    status: 'completed',
    note: 'Partial settlement over UPI',
    completedAt: new Date(),
    createdBy: user._id,
  });

  console.log(`[seed] Demo party "${party.title}" created with ${participants.length} participants.`);
  console.log('[seed] Login with:  demo@splitease.app / demo1234');

  await disconnectDB();
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('[seed] Failed:', error);
    process.exit(1);
  });
