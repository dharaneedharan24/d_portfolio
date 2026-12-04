import express from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import {
  uploadImage,
  uploadCertificateFile,
  uploadResumeFile,
} from '../middleware/uploadMiddleware.js';
import {
  getAdminDashboard,
  updateProfile,
  uploadProfilePhoto,
  uploadResume,
  deleteResume,
  createSkill,
  updateSkill,
  deleteSkill,
  createProject,
  updateProject,
  deleteProject,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  listMessages,
  updateMessageStatus,
  deleteMessage,
} from '../controllers/adminController.js';

const router = express.Router();

// Strictly protect every admin endpoint on the backend
router.use(protect, adminOnly);

// Admin overview (all projects/certificates including drafts, skills, profile, messages)
router.get('/dashboard', getAdminDashboard);

// Profile, photo & resume
router.put('/profile', updateProfile);
router.post('/profile/photo', uploadImage.single('photo'), uploadProfilePhoto);
router.post('/resume', uploadResumeFile.single('resume'), uploadResume);
router.delete('/resume', deleteResume);

// Skills management
router.post('/skills', createSkill);
router.put('/skills/:id', updateSkill);
router.delete('/skills/:id', deleteSkill);

// Projects management (Draft / Publish + Image Upload)
router.post('/projects', uploadImage.single('image'), createProject);
router.put('/projects/:id', uploadImage.single('image'), updateProject);
router.delete('/projects/:id', deleteProject);

// Certificates management (Draft / Publish + JPG/PNG/PDF Upload)
router.post('/certificates', uploadCertificateFile.single('file'), createCertificate);
router.put('/certificates/:id', uploadCertificateFile.single('file'), updateCertificate);
router.delete('/certificates/:id', deleteCertificate);

// Contact messages management
router.get('/messages', listMessages);
router.patch('/messages/:id', updateMessageStatus);
router.delete('/messages/:id', deleteMessage);

export default router;
