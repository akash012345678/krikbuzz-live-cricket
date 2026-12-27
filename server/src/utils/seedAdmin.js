import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables.');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  await connectDB();

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`Admin account already exists for ${email}`);
    } else {
      await User.create({
        name: 'Krikbuzz Admin',
        email,
        password,
        role: 'admin',
      });
      console.log(`Admin account created for ${email}`);
    }
  } catch (error) {
    console.error(`Failed to seed admin: ${error.message}`);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
