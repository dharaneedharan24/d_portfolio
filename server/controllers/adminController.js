import { Profile } from '../models/Profile.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Certificate } from '../models/Certificate.js';
import { Message } from '../models/Message.js';
import { uploadAsset, deleteAsset } from '../config/cloudinary.js';
import { isSafeUrl } from '../middleware/validateRequest.js';

const slugify = (value = '') =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const parseTechnologies = (raw) => {
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((t) => String(t).trim()).filter(Boolean);
        }
      } catch {
        // Fall through to comma split
      }
    }
    return trimmed
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
};

const parseBoolean = (value, fallback = true) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value === 'true') return true;
    if (value === 'false') return false;
  }
  return fallback;
};

const normalizeStatus = (value) => (value === 'draft' ? 'draft' : 'published');

// Dashboard Overview Bundle (Admin Only - includes drafts and messages)
export const getAdminDashboard = async (_req, res, next) => {
  try {
    const [profile, skills, projects, certificates, messages] = await Promise.all([
      Profile.findOne({ singletonKey: 'primary' }).lean(),
      Skill.find().sort({ order: 1, name: 1 }).lean(),
      Project.find().sort({ order: 1, createdAt: -1 }).lean(),
      Certificate.find().sort({ order: 1, createdAt: -1 }).lean(),
      Message.find().sort({ createdAt: -1 }).lean(),
    ]);

    res.json({
      profile,
      skills,
      projects,
      certificates,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

// Profile & Education
export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'fullName',
      'degree',
      'roles',
      'tagline',
      'bio',
      'college',
      'education',
      'technicalInterests',
      'socialLinks',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.socialLinks) {
      const { github, linkedin } = updates.socialLinks;
      if (!isSafeUrl(github) || !isSafeUrl(linkedin)) {
        return res.status(400).json({ message: 'Social URLs must start with http:// or https://.' });
      }
    }

    const profile = await Profile.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

export const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Photo file is required.' });
    }
    const uploaded = await uploadAsset(req.file, 'profile');
    const profile = await Profile.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: { photoUrl: uploaded.url } },
      { new: true, upsert: true }
    );
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'PDF resume file is required.' });
    }
    const existing = await Profile.findOne({ singletonKey: 'primary' });
    const uploaded = await uploadAsset(req.file, 'resumes');

    if (existing?.resumePublicId) {
      await deleteAsset(existing.resumePublicId, existing.resumeStorage);
    }

    const profile = await Profile.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        $set: {
          resumeUrl: uploaded.url,
          resumePublicId: uploaded.publicId,
          resumeStorage: uploaded.storage,
        },
      },
      { new: true, upsert: true }
    );
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

export const deleteResume = async (_req, res, next) => {
  try {
    const existing = await Profile.findOne({ singletonKey: 'primary' });
    if (existing?.resumePublicId) {
      await deleteAsset(existing.resumePublicId, existing.resumeStorage);
    }

    const profile = await Profile.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        $set: {
          resumeUrl: '',
          resumePublicId: '',
          resumeStorage: 'local',
        },
      },
      { new: true }
    );
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

// Skills
export const createSkill = async (req, res, next) => {
  try {
    const { name, category, level, tagline, iconKey, order } = req.body || {};
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ message: 'Skill name is required.' });
    }
    const skill = await Skill.create({
      name: name.trim(),
      category: category || 'Architecture',
      level: level !== undefined ? Number(level) : 85,
      tagline: tagline || '',
      iconKey: iconKey || 'code',
      order: Number(order || 0),
    });
    res.status(201).json({ skill });
  } catch (error) {
    next(error);
  }
};

export const updateSkill = async (req, res, next) => {
  try {
    const allowed = ['name', 'category', 'level', 'tagline', 'iconKey', 'order'];
    const updates = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }
    const skill = await Skill.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }
    res.json({ skill });
  } catch (error) {
    next(error);
  }
};

export const deleteSkill = async (req, res, next) => {
  try {
    const deleted = await Skill.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Skill not found.' });
    }
    res.json({ message: 'Skill deleted.', id: deleted._id });
  } catch (error) {
    next(error);
  }
};

// Projects
export const createProject = async (req, res, next) => {
  try {
    const {
      title,
      description,
      longDescription,
      technologies,
      githubUrl,
      liveUrl,
      category,
      status,
      featured,
      order,
    } = req.body || {};

    if (!title || !description) {
      return res.status(400).json({ message: 'Project title and description are required.' });
    }

    if (!isSafeUrl(githubUrl) || !isSafeUrl(liveUrl)) {
      return res.status(400).json({ message: 'Project URLs must use http or https.' });
    }

    let imageUrl = '';
    let imagePublicId = '';
    let imageStorage = 'local';

    if (req.file) {
      const uploaded = await uploadAsset(req.file, 'projects');
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
      imageStorage = uploaded.storage;
    }

    const project = await Project.create({
      title: String(title).trim(),
      slug: `${slugify(String(title)) || 'project'}-${Date.now().toString(36)}`,
      description: String(description).trim(),
      longDescription: String(longDescription || '').trim(),
      technologies: parseTechnologies(technologies),
      imageUrl,
      imagePublicId,
      imageStorage,
      githubUrl: String(githubUrl || '').trim(),
      liveUrl: String(liveUrl || '').trim(),
      category: String(category || 'Full-Stack').trim(),
      status: normalizeStatus(status),
      featured: parseBoolean(featured, true),
      order: Number(order || 0),
    });

    res.status(201).json({ project });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const { githubUrl, liveUrl, technologies, status, featured } = req.body || {};
    if (githubUrl !== undefined && !isSafeUrl(githubUrl)) {
      return res.status(400).json({ message: 'GitHub URL must use http or https.' });
    }
    if (liveUrl !== undefined && !isSafeUrl(liveUrl)) {
      return res.status(400).json({ message: 'Live Demo URL must use http or https.' });
    }

    const allowed = [
      'title',
      'description',
      'longDescription',
      'githubUrl',
      'liveUrl',
      'category',
      'order',
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (technologies !== undefined) {
      updates.technologies = parseTechnologies(technologies);
    }
    if (status !== undefined) {
      updates.status = normalizeStatus(status);
    }
    if (featured !== undefined) {
      updates.featured = parseBoolean(featured, existing.featured);
    }

    if (req.file) {
      const uploaded = await uploadAsset(req.file, 'projects');
      if (existing.imagePublicId) {
        await deleteAsset(existing.imagePublicId, existing.imageStorage);
      }
      updates.imageUrl = uploaded.url;
      updates.imagePublicId = uploaded.publicId;
      updates.imageStorage = uploaded.storage;
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ project });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Project not found.' });
    }
    if (deleted.imagePublicId) {
      await deleteAsset(deleted.imagePublicId, deleted.imageStorage);
    }
    res.json({ message: 'Project deleted.', id: deleted._id });
  } catch (error) {
    next(error);
  }
};

// Certificates
export const createCertificate = async (req, res, next) => {
  try {
    const { title, issuer, issueDate, credentialId, category, status, order } = req.body || {};
    if (!title || !issuer || !issueDate) {
      return res.status(400).json({ message: 'Title, issuer, and issue date are required.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a JPG, PNG, or PDF certificate file.' });
    }

    const uploaded = await uploadAsset(req.file, 'certificates');
    const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'image';

    const certificate = await Certificate.create({
      title: String(title).trim(),
      issuer: String(issuer).trim(),
      issueDate: String(issueDate).trim(),
      credentialId: String(credentialId || '').trim(),
      category: String(category || 'Technical').trim(),
      fileType,
      thumbnailUrl: uploaded.url,
      fileUrl: uploaded.url,
      publicId: uploaded.publicId,
      storage: uploaded.storage,
      status: normalizeStatus(status),
      order: Number(order || 0),
    });

    res.status(201).json({ certificate });
  } catch (error) {
    next(error);
  }
};

export const updateCertificate = async (req, res, next) => {
  try {
    const existing = await Certificate.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Certificate not found.' });
    }

    const allowed = ['title', 'issuer', 'issueDate', 'credentialId', 'category', 'order'];
    const updates = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (req.body?.status !== undefined) {
      updates.status = normalizeStatus(req.body.status);
    }

    if (req.file) {
      const uploaded = await uploadAsset(req.file, 'certificates');
      if (existing.publicId) {
        await deleteAsset(existing.publicId, existing.storage);
      }
      updates.fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'image';
      updates.fileUrl = uploaded.url;
      updates.thumbnailUrl = uploaded.url;
      updates.publicId = uploaded.publicId;
      updates.storage = uploaded.storage;
    }

    const certificate = await Certificate.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ certificate });
  } catch (error) {
    next(error);
  }
};

export const deleteCertificate = async (req, res, next) => {
  try {
    const deleted = await Certificate.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Certificate not found.' });
    }
    if (deleted.publicId) {
      await deleteAsset(deleted.publicId, deleted.storage);
    }
    res.json({ message: 'Certificate deleted.', id: deleted._id });
  } catch (error) {
    next(error);
  }
};

// Contact Messages
export const listMessages = async (_req, res, next) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).lean();
    res.json({ messages });
  } catch (error) {
    next(error);
  }
};

export const updateMessageStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['unread', 'read', 'archived'].includes(status)) {
      return res.status(400).json({ message: 'Invalid message status.' });
    }
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!message) {
      return res.status(404).json({ message: 'Message not found.' });
    }
    res.json({ message });
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const deleted = await Message.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Message not found.' });
    }
    res.json({ message: 'Message deleted.', id: deleted._id });
  } catch (error) {
    next(error);
  }
};
