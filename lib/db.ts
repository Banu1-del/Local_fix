import mongoose from 'mongoose';
import { autoSeedIfEmpty } from './seed-helper';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/localfix';

interface GlobalMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryServer?: any;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: GlobalMongoose | undefined;
}

let cached: GlobalMongoose = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = (async () => {
      try {
        const conn = await mongoose.connect(MONGODB_URI, { bufferCommands: false });
        await autoSeedIfEmpty();
        return conn;
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);

        // If local MongoDB server is refused (ECONNREFUSED) in development, spin up MongoMemoryServer fallback
        if (
          process.env.NODE_ENV !== 'production' &&
          (errorMsg.includes('ECONNREFUSED') || errorMsg.includes('connect ECONNREFUSED'))
        ) {
          console.warn(
            '⚠️ Local MongoDB server not detected at 127.0.0.1:27017. Spinning up in-memory MongoDB fallback...'
          );
          const { MongoMemoryServer } = await import('mongodb-memory-server');
          if (!cached.memoryServer) {
            cached.memoryServer = await MongoMemoryServer.create();
          }
          const memoryUri = cached.memoryServer.getUri();
          console.log('✅ In-memory MongoDB running at:', memoryUri);

          const conn = await mongoose.connect(memoryUri, { bufferCommands: false });
          await autoSeedIfEmpty();
          return conn;
        }

        throw err;
      }
    })();
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default dbConnect;
