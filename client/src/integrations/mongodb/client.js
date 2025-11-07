// integrations/mongodb/client.js
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI; // your MongoDB connection string
const client = new MongoClient(uri);

let db;

export async function connectDB() {
  if (!db) {
    await client.connect();
    db = client.db('community'); // your database name
  }
  return db;
}
