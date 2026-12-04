import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Profile } from '../models/Profile.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Certificate } from '../models/Certificate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getPortfolioBundle = async (_req, res, next) => {
  try {
    const [profile, skills, projects, certificates] = await Promise.all([
      Profile.findOne({ singletonKey: 'primary' }).lean(),
      Skill.find().sort({ order: 1, name: 1 }).lean(),
      Project.find({ status: 'published' }).sort({ order: 1, createdAt: -1 }).lean(),
      Certificate.find({ status: 'published' }).sort({ order: 1, createdAt: -1 }).lean(),
    ]);

    res.json({
      profile,
      skills,
      projects,
      certificates,
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (_req, res, next) => {
  try {
    const profile = await Profile.findOne({ singletonKey: 'primary' }).lean();
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

export const getSkills = async (_req, res, next) => {
  try {
    const skills = await Skill.find().sort({ order: 1, name: 1 }).lean();
    res.json({ skills });
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (_req, res, next) => {
  try {
    const projects = await Project.find({ status: 'published' })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    res.json({ projects });
  } catch (error) {
    next(error);
  }
};

export const getCertificates = async (_req, res, next) => {
  try {
    const certificates = await Certificate.find({ status: 'published' })
      .sort({ order: 1, createdAt: -1 })
      .lean();
    res.json({ certificates });
  } catch (error) {
    next(error);
  }
};

export const downloadResume = async (_req, res, next) => {
  try {
    const profile = await Profile.findOne({ singletonKey: 'primary' }).lean();

    if (!profile?.resumeUrl) {
      return res.status(404).json({ message: 'Resume has not been uploaded yet.' });
    }

    if (profile.resumeUrl.startsWith('http')) {
      return res.redirect(profile.resumeUrl);
    }

    if (profile.resumeUrl.startsWith('/uploads/')) {
      const localUploadedPath = path.resolve(__dirname, '..', profile.resumeUrl.replace(/^\//, ''));
      const uploadsRoot = path.resolve(__dirname, '..', 'uploads');
      if (localUploadedPath.startsWith(uploadsRoot)) {
        await fs.access(localUploadedPath);
        return res.download(localUploadedPath, 'Dharaneedharan_B_Resume.pdf');
      }
    }

    return res.status(404).json({ message: 'Resume file could not be located.' });
  } catch {
    return res.status(404).json({ message: 'Resume file is currently unavailable.' });
  }
};
