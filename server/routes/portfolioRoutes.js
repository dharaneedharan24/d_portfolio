import express from 'express';
import {
  getPortfolioBundle,
  getProfile,
  getSkills,
  getProjects,
  getCertificates,
  downloadResume,
} from '../controllers/portfolioController.js';

const router = express.Router();

router.get('/', getPortfolioBundle);
router.get('/profile', getProfile);
router.get('/skills', getSkills);
router.get('/projects', getProjects);
router.get('/certificates', getCertificates);
router.get('/resume', downloadResume);

export default router;
