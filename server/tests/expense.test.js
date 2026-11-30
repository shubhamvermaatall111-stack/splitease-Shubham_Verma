import request from 'supertest';
import { app, registerUser, authHeader } from './helpers.js';

async function setupParty(token, extraNames = ['Priya', 'Rohan']) {
  const partyRes = await request(app)
    .post('/api/parties')
    .set(authHeader(token))
    .send({ title: 'Split Test', date: new Date().toISOString(), currency: 'INR' });
  const partyId = partyRes.body.data.party._id;

  const participantsRes = await request(app)
    .get(`/api/parties/${partyId}/participants`)
    .set(authHeader(token));

  const participants = [...participantsRes.body.data.participants];

  for (const name of extraNames) {
    const created = await request(app)
      .post(`/api/parties/${partyId}/participants`)
      .set(authHeader(token))
      .send({ name });
    participants.push(created.body.data.participant);
  }

  return { partyId, participants };
}

describe('Expense API', () => {
  it('creates an equal split that sums exactly to the amount', async () => {
    const { token } = await registerUser();
    const { partyId, participants } = await setupParty(token); // 3 participants

    const res = await request(app)
      .post(`/api/parties/${partyId}/expenses`)
      .set(authHeader(token))
      .send({
        title: 'Cake',
        category: 'cake',
        amountMinor: 100000, // ₹1,000.00
        paidBy: participants[0]._id,
        splitType: 'equal',
        participantIds: participants.map((p) => p._id),
      });

    expect(res.status).toBe(201);
    const splits = res.body.data.expense.splits;
    const total = splits.reduce((sum, s) => sum + s.shareMinor, 0);
    expect(total).toBe(100000);
    expect(splits.map((s) => s.shareMinor).sort()).toEqual([33333, 33333, 33334]);
  });

  it('rejects a custom split that does not add up', async () => {
    const { token } = await registerUser();
    const { partyId, participants } = await setupParty(token);

    const res = await request(app)
      .post(`/api/parties/${partyId}/expenses`)
      .set(authHeader(token))
      .send({
        title: 'Bad Split',
        amountMinor: 100000,
        paidBy: participants[0]._id,
        splitType: 'custom',
        customShares: [{ participant: participants[1]._id, shareMinor: 50000 }],
      });

    expect(res.status).toBe(400);
  });

  it('accepts a valid custom split', async () => {
    const { token } = await registerUser();
    const { partyId, participants } = await setupParty(token, ['Friend']);

    const res = await request(app)
      .post(`/api/parties/${partyId}/expenses`)
      .set(authHeader(token))
      .send({
        title: 'Custom',
        amountMinor: 100000,
        paidBy: participants[0]._id,
        splitType: 'custom',
        customShares: [
          { participant: participants[0]._id, shareMinor: 70000 },
          { participant: participants[1]._id, shareMinor: 30000 },
        ],
      });

    expect(res.status).toBe(201);
  });

  it('rejects participants that do not belong to the party', async () => {
    const { token } = await registerUser();
    const { partyId, participants } = await setupParty(token);
    const other = await registerUser();
    const foreign = await setupParty(other.token);

    const res = await request(app)
      .post(`/api/parties/${partyId}/expenses`)
      .set(authHeader(token))
      .send({
        title: 'Foreign',
        amountMinor: 5000,
        paidBy: participants[0]._id,
        splitType: 'equal',
        participantIds: [foreign.participants[0]._id],
      });

    expect(res.status).toBe(400);
  });

  it('reflects correct net balances after an expense', async () => {
    const { token } = await registerUser();
    const { partyId, participants } = await setupParty(token, ['Friend']); // host + 1 friend

    await request(app)
      .post(`/api/parties/${partyId}/expenses`)
      .set(authHeader(token))
      .send({
        title: 'Food',
        amountMinor: 100000,
        paidBy: participants[0]._id,
        splitType: 'equal',
        participantIds: participants.map((p) => p._id),
      });

    const party = await request(app).get(`/api/parties/${partyId}`).set(authHeader(token));
    const balances = party.body.data.balances;

    const hostBalance = balances.find((b) => b.participant._id === participants[0]._id);
    const friendBalance = balances.find((b) => b.participant._id === participants[1]._id);

    expect(hostBalance.netMinor).toBe(50000);
    expect(friendBalance.netMinor).toBe(-50000);
  });

  it('can update and delete an expense', async () => {
    const { token } = await registerUser();
    const { partyId, participants } = await setupParty(token);

    const created = await request(app)
      .post(`/api/parties/${partyId}/expenses`)
      .set(authHeader(token))
      .send({
        title: 'Decor',
        amountMinor: 300000,
        paidBy: participants[0]._id,
        splitType: 'equal',
        participantIds: participants.map((p) => p._id),
      });
    const expenseId = created.body.data.expense._id;

    const updated = await request(app)
      .patch(`/api/parties/${partyId}/expenses/${expenseId}`)
      .set(authHeader(token))
      .send({ title: 'Decorations', amountMinor: 600000 });

    expect(updated.status).toBe(200);
    expect(updated.body.data.expense.amountMinor).toBe(600000);
    expect(updated.body.data.expense.splits.reduce((s, x) => s + x.shareMinor, 0)).toBe(600000);

    const deleted = await request(app)
      .delete(`/api/parties/${partyId}/expenses/${expenseId}`)
      .set(authHeader(token));
    expect(deleted.status).toBe(200);
  });
});
