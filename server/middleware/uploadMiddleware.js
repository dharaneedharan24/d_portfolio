import path from 'node:path';
import multer from 'multer';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const DOC_MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const DOC_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp']);

const PDF_MIME_TYPES = new Set(['application/pdf']);
const PDF_EXTENSIONS = new Set(['.pdf']);

const createUploader = ({ allowedMimes, allowedExts, maxSizeBytes }) =>
  multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxSizeBytes,
      files: 1,
    },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedMimes.has(file.mimetype) || !allowedExts.has(ext)) {
        return cb(
          new Error(`Unsupported file type. Allowed extensions: ${Array.from(allowedExts).join(', ')}`)
        );
      }
      cb(null, true);
    },
  });

const IS_VERCEL = Boolean(process.env.VERCEL);

export const uploadImage = createUploader({
  allowedMimes: IMAGE_MIME_TYPES,
  allowedExts: IMAGE_EXTENSIONS,
  maxSizeBytes: (IS_VERCEL ? 4 : 5) * 1024 * 1024,
});

export const uploadCertificateFile = createUploader({
  allowedMimes: DOC_MIME_TYPES,
  allowedExts: DOC_EXTENSIONS,
  maxSizeBytes: (IS_VERCEL ? 4 : 10) * 1024 * 1024,
});

export const uploadResumeFile = createUploader({
  allowedMimes: PDF_MIME_TYPES,
  allowedExts: PDF_EXTENSIONS,
  maxSizeBytes: (IS_VERCEL ? 4 : 10) * 1024 * 1024,
});
