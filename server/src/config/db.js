import mongoose from 'mongoose';
import { env, isProd, isTest } from './env.js';

let memoryServer = null;

/**
 * Establish a single shared Mongoose connection.
 * When ENABLE_MEMORY_DB is on (and no URI is provided) we transparently spin up
 * an in-memory MongoDB so the API can run for a quick local demo.
 */
export async function connectDB() {
  // Tests always use a throwaway in-memory database: they must never touch a
  // configured cluster (or depend on its current contents).
  let uri = isTest ? null : env.MONGODB_URI;

  if (!uri && (env.ENABLE_MEMORY_DB || isTest)) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    if (!isTest) {
      // eslint-disable-next-line no-console
      console.log(`[db] In-memory MongoDB started at ${uri}`);
    }
  }

  if (!uri) {
    throw new Error('No MongoDB URI available. Set MONGODB_URI or ENABLE_MEMORY_DB=true.');
  }

  mongoose.set('strictQuery', true);
  // Auto-build indexes in dev/test; in production they should be built via CI.
  mongoose.set('autoIndex', !isProd);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
  });

  if (!isTest) {
    // eslint-disable-next-line no-console
    console.log(`[db] MongoDB connected (${mongoose.connection.name})`);
  }

  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
