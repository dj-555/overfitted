import { MongoClient } from 'mongodb';

const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
};

/**
 * Returns a cached MongoDB Atlas client if MONGODB_URI is configured.
 * Returns null gracefully if running in 0-backend offline/fallback mode.
 */
export async function getMongoClient(): Promise<MongoClient | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<db_username>') || uri.includes('<db_password>')) {
    return null;
  }

  try {
    if (!globalForMongo._mongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 3500,
        connectTimeoutMS: 3500,
      });
      globalForMongo._mongoClientPromise = client.connect();
    }
    return await globalForMongo._mongoClientPromise;
  } catch {
    return null;
  }
}
