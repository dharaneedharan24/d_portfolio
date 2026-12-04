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

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const sanitizeExtension = (originalName) => {
  const ext = path.extname(originalName || '').toLowerCase();
  return /^[.][a-z0-9]{1,8}$/.test(ext) ? ext : '';
};

export const uploadAsset = async (file, folder = 'portfolio') => {
  if (!file || !file.buffer) {
    throw new Error('Invalid file payload.');
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');

  if (isCloudinaryConfigured()) {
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

  if (storage === 'cloudinary' && isCloudinaryConfigured()) {
    await cloudinary.uploader.destroy(publicId).catch(() => null);
    await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' }).catch(() => null);
    return;
  }

  const resolved = path.resolve(UPLOADS_ROOT, publicId);
  if (resolved.startsWith(UPLOADS_ROOT)) {
    await fs.unlink(resolved).catch(() => null);
  }
};
