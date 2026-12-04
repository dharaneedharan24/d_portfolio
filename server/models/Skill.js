import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 60,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: ['Systems', 'Frontend', 'Backend', 'Database', 'Architecture', 'Security'],
      default: 'Architecture',
    },
    level: {
      type: Number,
      min: 1,
      max: 100,
      default: 85,
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    iconKey: {
      type: String,
      trim: true,
      default: 'code',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export const Skill = mongoose.model('Skill', skillSchema);
