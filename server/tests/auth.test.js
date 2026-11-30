import request from 'supertest';
import { app, registerUser, authHeader, uniqueEmail } from './helpers.js';

describe('Auth API', () => {
  it('registers a new user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: uniqueEmail('ada'),
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toMatch(/ada/);
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(typeof res.body.data.token).toBe('string');
  });

  it('rejects duplicate email registration', async () => {
    const { payload } = await registerUser();
    const res = await request(app).post('/api/auth/register').send(payload);
    expect(res.status).toBe(409);
  });

  it('rejects a weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Weak',
      email: uniqueEmail('weak'),
      password: '123',
    });
    expect(res.status).toBe(400);
  });

  it('logs in with valid credentials', async () => {
    const { payload } = await registerUser();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: payload.email, password: payload.password });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });

  it('rejects login with a wrong password', async () => {
    const { payload } = await registerUser();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: payload.email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('returns the current user for a valid token', async () => {
    const { token, user } = await registerUser();
    const res = await request(app).get('/api/auth/me').set(authHeader(token));
    expect(res.status).toBe(200);
    expect(res.body.data.user._id).toBe(user._id);
  });

  it('rejects a missing or invalid token', async () => {
    const missing = await request(app).get('/api/auth/me');
    expect(missing.status).toBe(401);

    const invalid = await request(app).get('/api/auth/me').set(authHeader('not-a-real-token'));
    expect(invalid.status).toBe(401);
  });
});
