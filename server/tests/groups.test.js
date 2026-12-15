import request from 'supertest';
import { app, registerUser, authHeader } from './helpers.js';

const MEMBERS = ['Aman', 'Riya', 'Kabir'];

const createGroup = (token, body) =>
  request(app).post('/api/groups').set(authHeader(token)).send(body);

/** Register a user, create one group and return `{ token, groupId }`. */
async function setup() {
  const { token } = await registerUser();
  const { body } = await createGroup(token, { name: 'Trip', members: MEMBERS });
  return { token, groupId: body.data.group._id };
}

describe('Week 3 — Groups API', () => {
  it('requires a token (401) for every group route', async () => {
    const res = await request(app).get('/api/groups');
    expect(res.status).toBe(401);
  });

  it('creates a group and lists it back for the owner', async () => {
    const { token } = await registerUser();
    const res = await createGroup(token, { name: 'Goa Trip', members: MEMBERS });

    expect(res.status).toBe(201);
    expect(res.body.data.group.name).toBe('Goa Trip');
    expect(res.body.data.group.members).toEqual(MEMBERS);

    const list = await request(app).get('/api/groups').set(authHeader(token));
    expect(list.status).toBe(200);
    expect(list.body.data.groups).toHaveLength(1);
  });

  it('rejects a group with fewer than 2 members (400)', async () => {
    const { token } = await registerUser();
    const res = await createGroup(token, { name: 'Solo', members: ['Only Me'] });
    expect(res.status).toBe(400);
  });

  it("keeps each user's groups private", async () => {
    const alice = await registerUser({ name: 'Alice' });
    const bob = await registerUser({ name: 'Bob' });

    await createGroup(alice.token, { name: 'Alice Group', members: MEMBERS });

    const bobList = await request(app).get('/api/groups').set(authHeader(bob.token));
    expect(bobList.status).toBe(200);
    expect(bobList.body.data.groups).toHaveLength(0);
  });

  it("returns 404 (not the data) when guessing another user's group", async () => {
    const alice = await registerUser();
    const bob = await registerUser();

    const { body } = await createGroup(alice.token, { name: 'Secret', members: MEMBERS });
    const groupId = body.data.group._id;

    const listRes = await request(app)
      .get(`/api/groups/${groupId}/expenses`)
      .set(authHeader(bob.token));
    expect(listRes.status).toBe(404);

    const delRes = await request(app).delete(`/api/groups/${groupId}`).set(authHeader(bob.token));
    expect(delRes.status).toBe(404);
  });
});

describe('Week 3 — Group expenses API', () => {
  it('adds an expense when paidBy is a member (201)', async () => {
    const { token, groupId } = await setup();
    const res = await request(app)
      .post(`/api/groups/${groupId}/expenses`)
      .set(authHeader(token))
      .send({ description: 'Dinner', amount: 1200, paidBy: 'Aman' });

    expect(res.status).toBe(201);
    expect(res.body.data.expense).toMatchObject({
      description: 'Dinner',
      amount: 1200,
      paidBy: 'Aman',
    });
  });

  it('rejects an expense whose paidBy is not a member (400)', async () => {
    const { token, groupId } = await setup();
    const res = await request(app)
      .post(`/api/groups/${groupId}/expenses`)
      .set(authHeader(token))
      .send({ description: 'Dinner', amount: 1200, paidBy: 'Stranger' });

    expect(res.status).toBe(400);
  });

  it('edits an expense with PUT (200)', async () => {
    const { token, groupId } = await setup();
    const created = (
      await request(app)
        .post(`/api/groups/${groupId}/expenses`)
        .set(authHeader(token))
        .send({ description: 'Dinner', amount: 1200, paidBy: 'Aman' })
    ).body.data.expense;

    const res = await request(app)
      .put(`/api/groups/${groupId}/expenses/${created._id}`)
      .set(authHeader(token))
      .send({ description: 'Big Dinner', amount: 1500 });

    expect(res.status).toBe(200);
    expect(res.body.data.expense).toMatchObject({ description: 'Big Dinner', amount: 1500 });
  });

  it('deletes an expense, then 404 on a second delete', async () => {
    const { token, groupId } = await setup();
    const created = (
      await request(app)
        .post(`/api/groups/${groupId}/expenses`)
        .set(authHeader(token))
        .send({ description: 'Dinner', amount: 1200, paidBy: 'Aman' })
    ).body.data.expense;

    const del = await request(app)
      .delete(`/api/groups/${groupId}/expenses/${created._id}`)
      .set(authHeader(token));
    expect(del.status).toBe(200);

    const again = await request(app)
      .delete(`/api/groups/${groupId}/expenses/${created._id}`)
      .set(authHeader(token));
    expect(again.status).toBe(404);
  });

  it('deletes a group together with its expenses', async () => {
    const { token, groupId } = await setup();
    await request(app)
      .post(`/api/groups/${groupId}/expenses`)
      .set(authHeader(token))
      .send({ description: 'Dinner', amount: 1200, paidBy: 'Aman' });

    const del = await request(app).delete(`/api/groups/${groupId}`).set(authHeader(token));
    expect(del.status).toBe(200);

    const after = await request(app).get('/api/groups').set(authHeader(token));
    expect(after.body.data.groups).toHaveLength(0);

    const exp = await request(app).get(`/api/groups/${groupId}/expenses`).set(authHeader(token));
    expect(exp.status).toBe(404);
  });
});
