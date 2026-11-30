import request from 'supertest';
import { createApp } from '../src/app.js';

export const app = createApp();

let counter = 0;

export function uniqueEmail(prefix = 'user') {
  counter += 1;
  return `${prefix}${Date.now()}${counter}@test.dev`;
}

/** Register a new user and return `{ user, token, payload, password }`. */
export async function registerUser(overrides = {}) {
  const password = overrides.password || 'password123';
  const payload = {
    name: overrides.name || 'Test User',
    email: overrides.email || uniqueEmail(),
    password,
  };

  const res = await request(app).post('/api/auth/register').send(payload);
  if (res.status !== 201) {
    throw new Error(`registerUser failed: ${res.status} ${JSON.stringify(res.body)}`);
  }

  return { ...res.body.data, payload, password };
}

export function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}
