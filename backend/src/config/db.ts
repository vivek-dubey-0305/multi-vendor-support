import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB(): Promise<void> {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI is not configured in environment variables');
  }
  await mongoose.connect(env.mongodbUri);
  console.log('Connected to MongoDB Atlas');
}
