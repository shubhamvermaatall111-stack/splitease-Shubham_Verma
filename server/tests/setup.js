import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';

// Spin up an in-memory MongoDB for the whole test run.
beforeAll(async () => {
  await connectDB();
}, 60000);

afterEach(async () => {
  const { db } = mongoose.connection;
  if (!db) return;
  const collections = await db.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await disconnectDB();
});
