import mongoose from 'mongoose';
import './models/Entry.js';

export async function connectDb(uri, dbName = 'health_tracker') {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName });
  await mongoose.model('Entry').init(); // create the unique index
  return mongoose.connection;
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
