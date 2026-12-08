import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Profile } from '../models/Profile.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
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
    await connectDB();

    await Profile.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $setOnInsert: verifiedInitialProfile },
      { upsert: true, new: true }
    );

    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const existingAdmin = await User.findOne({ email: process.env.ADMIN_EMAIL.toLowerCase() });
      if (!existingAdmin) {
        await User.create({
          name: 'Dharaneedharan B',
          email: process.env.ADMIN_EMAIL.toLowerCase(),
          password: process.env.ADMIN_PASSWORD,
          role: 'admin',
        });
        console.log(`Admin user seeded for ${process.env.ADMIN_EMAIL.toLowerCase()}`);
      }
    }

    console.log('Portfolio initialized with verified identity (no demo content).');
    process.exit(0);
  } catch (error) {
    console.error('Initialization failed:', error.message);
    process.exit(1);
  }
};

seed();
