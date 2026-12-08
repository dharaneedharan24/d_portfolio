import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '..', 'uploads');

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const ensureCloudinaryConfig = () => {
  if (!isCloudinaryConfigured()) return false;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return true;
};

ensureCloudinaryConfig();

const sanitizeExtension = (originalName) => {
  const ext = path.extname(originalName || '').toLowerCase();
  return /^[.][a-z0-9]{1,8}$/.test(ext) ? ext : '';
};

export const uploadAsset = async (file, folder = 'portfolio') => {
  if (!file || !file.buffer) {
    const err = new Error('Invalid file payload.');
    err.statusCode = 400;
    throw err;
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');

  if (ensureCloudinaryConfig()) {
    const isPdf = file.mimetype === 'application/pdf';
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `dharaneedharan-portfolio/${safeFolder}`,
          resource_type: isPdf ? 'raw' : 'image',
        },
        (error, result) => {
          if (error) return reject(error);
          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
            storage: 'cloudinary',
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  if (process.env.VERCEL) {
    const err = new Error(
      'File uploads on Vercel require CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
    err.statusCode = 503;
    throw err;
  }

  const targetDir = path.join(UPLOADS_ROOT, safeFolder);
  await fs.mkdir(targetDir, { recursive: true });
  const ext = sanitizeExtension(file.originalname);
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(targetDir, fileName);

  await fs.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${safeFolder}/${fileName}`,
    publicId: `${safeFolder}/${fileName}`,
    storage: 'local',
  };
};

export const deleteAsset = async (publicId, storage = 'local') => {
  if (!publicId) return;

  if (storage === 'cloudinary' && ensureCloudinaryConfig()) {
    await cloudinary.uploader.destroy(publicId).catch(() => null);
    await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' }).catch(() => null);
    return;
  }

  if (process.env.VERCEL) return;

  const resolved = path.resolve(UPLOADS_ROOT, publicId);
  if (resolved.startsWith(UPLOADS_ROOT)) {
    await fs.unlink(resolved).catch(() => null);
  }
};
