import request from 'supertest';
import { app, registerUser, authHeader } from './helpers.js';

async function setupPartyWithExpense(token) {
  const partyRes = await request(app)
    .post('/api/parties')
    .set(authHeader(token))
    .send({ title: 'Settle Test', date: new Date().toISOString(), currency: 'INR' });
  const partyId = partyRes.body.data.party._id;

  const hostRes = await request(app)
    .get(`/api/parties/${partyId}/participants`)
    .set(authHeader(token));
  const host = hostRes.body.data.participants[0];

  const friendRes = await request(app)
    .post(`/api/parties/${partyId}/participants`)
    .set(authHeader(token))
    .send({ name: 'Friend' });
  const friend = friendRes.body.data.participant;

  // Host pays 1000, split equally -> friend owes host 500.
  await request(app)
    .post(`/api/parties/${partyId}/expenses`)
    .set(authHeader(token))
    .send({
      title: 'Dinner',
      amountMinor: 100000,
      paidBy: host._id,
      splitType: 'equal',
      participantIds: [host._id, friend._id],
    });

  return { partyId, host, friend };
}

describe('Settlement API', () => {
  it('suggests the correct settlement', async () => {
    const { token } = await registerUser();
    const { partyId, host, friend } = await setupPartyWithExpense(token);

    const res = await request(app).get(`/api/parties/${partyId}/settlements`).set(authHeader(token));
    expect(res.status).toBe(200);
    expect(res.body.data.suggested).toHaveLength(1);
    expect(res.body.data.suggested[0].fromParticipant).toBe(friend._id);
    expect(res.body.data.suggested[0].toParticipant).toBe(host._id);
    expect(res.body.data.suggested[0].amountMinor).toBe(50000);
  });

  it('records a settlement and reflects it in balances', async () => {
    const { token } = await registerUser();
    const { partyId, host, friend } = await setupPartyWithExpense(token);

    const created = await request(app)
      .post(`/api/parties/${partyId}/settlements`)
      .set(authHeader(token))
      .send({
        fromParticipant: friend._id,
        toParticipant: host._id,
        amountMinor: 50000,
        method: 'upi',
      });
    expect(created.status).toBe(201);

    const res = await request(app).get(`/api/parties/${partyId}/settlements`).set(authHeader(token));
    // No outstanding transfers remain.
    expect(res.body.data.suggested).toHaveLength(0);

    const balances = res.body.data.balances;
    expect(balances.find((b) => b.participant._id === friend._id).netMinor).toBe(0);
    expect(balances.find((b) => b.participant._id === host._id).netMinor).toBe(0);
  });

  it('rejects a self-settlement', async () => {
    const { token } = await registerUser();
    const { partyId, host } = await setupPartyWithExpense(token);

    const res = await request(app)
      .post(`/api/parties/${partyId}/settlements`)
      .set(authHeader(token))
      .send({ fromParticipant: host._id, toParticipant: host._id, amountMinor: 1000 });

    expect(res.status).toBe(400);
  });
});
