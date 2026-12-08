import mongoose from 'mongoose';

const cached = globalThis.__mongooseCache || { conn: null, promise: null };
globalThis.__mongooseCache = cached;

export const getMongoUri = () => process.env.MONGODB_URI || process.env.MONGO_URI || '';

export const connectDB = async () => {
  const uri = getMongoUri();
  if (!uri) {
    const err = new Error('MONGODB_URI (or MONGO_URI) environment variable is required.');
    err.statusCode = 500;
    throw err;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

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
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};
