import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    issuer: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    issueDate: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    credentialId: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: 'Technical',
    },
    fileType: {
      type: String,
      enum: ['image', 'pdf'],
      default: 'image',
    },
    thumbnailUrl: {
      type: String,
      required: true,
      trim: true,
    },
    fileUrl: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      default: '',
    },
    storage: {
      type: String,
      enum: ['local', 'cloudinary'],
      default: 'local',
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export const Certificate = mongoose.model('Certificate', certificateSchema);
