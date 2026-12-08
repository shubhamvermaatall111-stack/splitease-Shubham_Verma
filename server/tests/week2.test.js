import request from 'supertest';
import { app } from './helpers.js';

const addPerson = (name) => request(app).post('/api/people').send({ name });

describe('Week 2 — People API', () => {
  it('GET /api/people lists people (empty to start) with 200', async () => {
    const res = await request(app).get('/api/people');
    expect(res.status).toBe(200);
    expect(res.body.data.people).toEqual([]);
  });

  it('POST /api/people adds a person with 201', async () => {
    const res = await addPerson('Aman');
    expect(res.status).toBe(201);
    expect(res.body.data.person.name).toBe('Aman');
  });

  it('POST /api/people rejects a duplicate name with 400', async () => {
    await addPerson('Aman');
    const res = await addPerson('aman');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/already exists/i);
  });

  it('POST /api/people rejects a missing name with 400', async () => {
    const res = await request(app).post('/api/people').send({});
    expect(res.status).toBe(400);
    expect(res.body.error.details.name[0]).toMatch(/required/i);
  });

  it('DELETE /api/people/:id removes the person and their expenses with 200', async () => {
    const person = (await addPerson('Riya')).body.data.person;
    await request(app)
      .post('/api/expenses')
      .send({ description: 'Cake', amount: 500, paidBy: 'Riya' });

    const res = await request(app).delete(`/api/people/${person._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.expensesDeleted).toBe(1);

    const { body } = await request(app).get('/api/expenses');
    expect(body.data.expenses).toHaveLength(0);
  });

  it('DELETE /api/people/:id returns 404 for an unknown id', async () => {
    const res = await request(app).delete('/api/people/64b7f3c2f1a2b3c4d5e6f7a8');
    expect(res.status).toBe(404);
  });
});

describe('Week 2 — Expenses API', () => {
  beforeEach(async () => {
    await addPerson('Aman');
  });

  it('GET /api/expenses lists expenses newest first with 200', async () => {
    await request(app)
      .post('/api/expenses')
      .send({ description: 'Old', amount: 100, paidBy: 'Aman', date: '2024-01-01' });
    await request(app)
      .post('/api/expenses')
      .send({ description: 'New', amount: 200, paidBy: 'Aman', date: '2024-06-01' });

    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(200);
    expect(res.body.data.expenses.map((e) => e.description)).toEqual(['New', 'Old']);
  });

  it('POST /api/expenses adds an expense with 201', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ description: 'Dinner', amount: 900, paidBy: 'Aman' });

    expect(res.status).toBe(201);
    expect(res.body.data.expense).toMatchObject({
      description: 'Dinner',
      amount: 900,
      paidBy: 'Aman',
    });
  });

  it('POST /api/expenses rejects a missing description with 400', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: 900, paidBy: 'Aman' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.description[0]).toMatch(/required/i);
  });

  it('POST /api/expenses rejects an amount that is not above 0 with 400', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ description: 'Bad', amount: 0, paidBy: 'Aman' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.amount[0]).toMatch(/greater than 0/i);
  });

  it('POST /api/expenses rejects an unknown person with 400', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ description: 'Ghost', amount: 50, paidBy: 'Nobody' });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/unknown person/i);
  });

  it('PUT /api/expenses/:id edits an expense with 200', async () => {
    const created = (
      await request(app)
        .post('/api/expenses')
        .send({ description: 'Dinner', amount: 900, paidBy: 'Aman' })
    ).body.data.expense;

    const res = await request(app)
      .put(`/api/expenses/${created._id}`)
      .send({ description: 'Big Dinner', amount: 1200 });

    expect(res.status).toBe(200);
    expect(res.body.data.expense).toMatchObject({ description: 'Big Dinner', amount: 1200 });
  });

  it('DELETE /api/expenses/:id deletes with 200, then 404 on the next edit', async () => {
    const created = (
      await request(app)
        .post('/api/expenses')
        .send({ description: 'Dinner', amount: 900, paidBy: 'Aman' })
    ).body.data.expense;

    const del = await request(app).delete(`/api/expenses/${created._id}`);
    expect(del.status).toBe(200);

    const again = await request(app).put(`/api/expenses/${created._id}`).send({ amount: 5 });
    expect(again.status).toBe(404);
  });
});
