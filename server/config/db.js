import mongoose from 'mongoose';

export const dbState = {
  mode: 'local', // 'mongo' | 'local'
  connected: false,
};

export async function connectDB() {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    dbState.mode = 'local';
    dbState.connected = true;
    console.log('[DB] MONGODB_URI not set – running in local JSON store mode (zero-setup).');
    return dbState;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 6000 });
    dbState.mode = 'mongo';
    dbState.connected = true;
    console.log('[DB] Connected to MongoDB.');
    return dbState;
  } catch (err) {
    console.error('[DB] MongoDB connection failed:', err.message);
    if (process.env.NODE_ENV === 'production') {
      throw err;
    }
    dbState.mode = 'local';
    dbState.connected = true;
    console.warn('[DB] Falling back to local JSON store mode for development.');
    return dbState;
  }
}
