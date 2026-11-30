import request from 'supertest';
import { app, registerUser, authHeader } from './helpers.js';

async function createParty(token, overrides = {}) {
  const res = await request(app)
    .post('/api/parties')
    .set(authHeader(token))
    .send({
      title: 'Test Birthday',
      theme: 'Birthday Party',
      date: new Date(Date.now() + 86400000).toISOString(),
      currency: 'INR',
      ...overrides,
    });
  return res;
}

describe('Party API', () => {
  it('creates a party and auto-adds the host as a participant', async () => {
    const { token, user } = await registerUser({ name: 'Host Person' });
    const res = await createParty(token, { coverColor: 'sunset' });

    expect(res.status).toBe(201);
    expect(res.body.data.party.title).toBe('Test Birthday');
    expect(res.body.data.party.coverColor).toBe('sunset');

    const partyId = res.body.data.party._id;
    const participants = await request(app)
      .get(`/api/parties/${partyId}/participants`)
      .set(authHeader(token));

    expect(participants.body.data.count).toBe(1);
    expect(participants.body.data.participants[0].role).toBe('host');
    expect(participants.body.data.participants[0].user).toBe(user._id);
  });

  it('lists only the parties a user can access', async () => {
    const owner = await registerUser();
    const outsider = await registerUser();
    await createParty(owner.token, { title: 'Owner Party' });

    const mine = await request(app).get('/api/parties').set(authHeader(owner.token));
    expect(mine.body.data.count).toBe(1);

    const theirs = await request(app).get('/api/parties').set(authHeader(outsider.token));
    expect(theirs.body.data.count).toBe(0);
  });

  it('returns a full snapshot for an accessible party', async () => {
    const { token } = await registerUser();
    const created = await createParty(token);
    const partyId = created.body.data.party._id;

    const res = await request(app).get(`/api/parties/${partyId}`).set(authHeader(token));
    expect(res.status).toBe(200);
    expect(res.body.data.participants).toHaveLength(1);
    expect(res.body.data.totalSpentMinor).toBe(0);
    expect(Array.isArray(res.body.data.transfers)).toBe(true);
  });

  it('forbids access to another user\'s private party', async () => {
    const owner = await registerUser();
    const outsider = await registerUser();
    const created = await createParty(owner.token);
    const partyId = created.body.data.party._id;

    const res = await request(app).get(`/api/parties/${partyId}`).set(authHeader(outsider.token));
    expect(res.status).toBe(403);
  });

  it('only lets the host update or delete the party', async () => {
    const owner = await registerUser();
    const outsider = await registerUser();
    const created = await createParty(owner.token);
    const partyId = created.body.data.party._id;

    const forbidden = await request(app)
      .patch(`/api/parties/${partyId}`)
      .set(authHeader(outsider.token))
      .send({ title: 'Hacked' });
    expect(forbidden.status).toBe(403);

    const updated = await request(app)
      .patch(`/api/parties/${partyId}`)
      .set(authHeader(owner.token))
      .send({ title: 'Renamed Party' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.party.title).toBe('Renamed Party');

    const deleted = await request(app)
      .delete(`/api/parties/${partyId}`)
      .set(authHeader(owner.token));
    expect(deleted.status).toBe(200);

    const gone = await request(app).get(`/api/parties/${partyId}`).set(authHeader(owner.token));
    expect(gone.status).toBe(404);
  });

  it('validates the create payload', async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .post('/api/parties')
      .set(authHeader(token))
      .send({ title: 'x' }); // missing date, too-short title
    expect(res.status).toBe(400);
  });
});
