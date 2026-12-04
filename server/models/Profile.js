import mongoose from 'mongoose';

const educationItemSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: '' },
    period: { type: String, required: true, trim: true },
    highlights: [{ type: String, trim: true }],
  },
  { _id: true }
);

const profileSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      default: 'DHARANEEDHARAN B',
    },
    degree: {
      type: String,
      required: true,
      trim: true,
      default: 'B.E. Computer Science Engineering',
    },
    roles: {
      type: [String],
      default: ['Full-Stack Developer'],
    },
    tagline: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    photoUrl: {
      type: String,
      trim: true,
      default: '/images/profile.jpg',
    },
    resumeUrl: {
      type: String,
      trim: true,
      default: '',
    },
    resumePublicId: {
      type: String,
      default: '',
    },
    resumeStorage: {
      type: String,
      enum: ['local', 'cloudinary'],
      default: 'local',
    },
    college: {
      name: { type: String, trim: true, default: '' },
      department: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
      period: { type: String, trim: true, default: '' },
      status: { type: String, trim: true, default: '' },
    },
    education: {
      type: [educationItemSchema],
      default: [],
    },
    technicalInterests: {
      type: [String],
      default: [],
    },
    socialLinks: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      location: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
