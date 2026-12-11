import dns from 'node:dns';
import mongoose from 'mongoose';

const cached = globalThis.__mongooseCache || { conn: null, promise: null };
globalThis.__mongooseCache = cached;

const LOOPBACK_DNS = new Set(['127.0.0.1', '::1']);

const ensureResolvableSrvDns = (uri) => {
  if (!uri.startsWith('mongodb+srv://')) return;
  const currentServers = dns.getServers();
  if (currentServers.length === 0 || currentServers.every((ip) => LOOPBACK_DNS.has(ip))) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
};

export const getMongoUri = () =>
  (process.env.MONGO_URI || process.env.MONGODB_URI || '').trim();

export const connectDB = async () => {
  const uri = getMongoUri();
  if (!uri) {
    const err = new Error(
      'Database connection failed: MONGO_URI (or MONGODB_URI) environment variable is missing.'
    );
    err.statusCode = 500;
    throw err;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  ensureResolvableSrvDns(uri);

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      })
      .catch((error) => {
        cached.promise = null;
        cached.conn = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};
