import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import validator from 'validator';
import { connectDB, getMongoUri } from '../config/db.js';
import { User } from '../models/User.js';
import { Profile } from '../models/Profile.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env if present, without overriding environment variables passed at runtime (e.g., Atlas MONGO_URI)
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config();

const verifiedInitialProfile = {
  singletonKey: 'primary',
  fullName: 'DHARANEEDHARAN B',
  degree: 'B.E. Computer Science Engineering',
  roles: ['Full-Stack Developer'],
  tagline: 'Full-Stack Developer',
  bio: '',
  photoUrl: '/images/profile.jpg',
  resumeUrl: '',
  resumePublicId: '',
  resumeStorage: 'local',
  college: {
    name: '',
    department: '',
    location: '',
    period: '',
    status: '',
  },
  education: [],
  technicalInterests: [],
  socialLinks: {
    github: '',
    linkedin: '',
    email: '',
    location: '',
  },
};

const seed = async () => {
  try {
    const uri = getMongoUri();
    if (!uri) {
      throw new Error(
        'Missing MONGO_URI environment variable. Pass your MongoDB Atlas URI before running seed.'
      );
    }

    await connectDB();

    await Profile.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $setOnInsert: verifiedInitialProfile },
      { upsert: true, new: true }
    );

    const adminEmail =
      typeof process.env.ADMIN_EMAIL === 'string'
        ? process.env.ADMIN_EMAIL.trim().toLowerCase()
        : '';
    const adminPassword =
      typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD : '';

    if (!adminEmail || !adminPassword) {
      throw new Error(
        'Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variable. Both are required to seed the admin account.'
      );
    }

    if (!validator.isEmail(adminEmail)) {
      throw new Error(`Invalid ADMIN_EMAIL format: "${adminEmail}".`);
    }

    if (adminPassword.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
    }

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log(`Admin user already exists for ${adminEmail} (skipped duplicate creation).`);
    } else {
      await User.create({
        name: 'Dharaneedharan B',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Admin user created successfully for ${adminEmail} (password hashed with bcrypt).`);
    }

    console.log('Seed completed cleanly.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    await mongoose.disconnect().catch(() => null);
    process.exit(1);
  }
};

seed();
