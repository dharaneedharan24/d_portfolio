import { useState } from 'react';
import {
  Edit3,
  Eye,
  EyeOff,
  FolderGit2,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest, apiUrl } from '../../api/client.js';

const EMPTY_FORM = {
  title: '',
  description: '',
  longDescription: '',
  category: 'Full-Stack',
  technologies: '',
  githubUrl: '',
  liveUrl: '',
  status: 'published',
};

export function ProjectsManager({ projects = [], token, onRefresh, onNotify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setImageFile(null);
  };

  const handleEdit = (project) => {
    setEditingId(project._id);
    setForm({
      title: project.title || '',
      description: project.description || '',
      longDescription: project.longDescription || '',
      category: project.category || 'Full-Stack',
      technologies: (project.technologies || []).join(', '),
      githubUrl: project.githubUrl || '',
      liveUrl: project.liveUrl || '',
      status: project.status || 'published',
    });
    setImageFile(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('longDescription', form.longDescription);
      fd.append('category', form.category);
      fd.append('technologies', form.technologies);
      fd.append('githubUrl', form.githubUrl);
      fd.append('liveUrl', form.liveUrl);
      fd.append('status', form.status);
      if (imageFile) {
        fd.append('image', imageFile);
      }

      if (editingId) {
        await apiRequest(`/api/admin/projects/${editingId}`, {
          method: 'PUT',
          token,
          body: fd,
        });
        onNotify('success', 'Project updated in MongoDB.');
      } else {
        await apiRequest('/api/admin/projects', {
          method: 'POST',
          token,
          body: fd,
        });
        onNotify('success', 'Project created and saved in MongoDB.');
      }
      resetForm();
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await apiRequest(`/api/admin/projects/${project._id}`, {
        method: 'PUT',
        token,
        body: { status: nextStatus },
      });
      onNotify('success', `Project moved to ${nextStatus}.`);
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    }
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete project "${project.title}"?`)) return;
    try {
      await apiRequest(`/api/admin/projects/${project._id}`, {
        method: 'DELETE',
        token,
      });
      if (editingId === project._id) resetForm();
      onNotify('success', 'Project deleted.');
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="cyber-card space-y-4 rounded-2xl p-5 sm:p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
            {editingId ? <Edit3 className="h-4 w-4 text-[#E30B5C]" /> : <Plus className="h-4 w-4 text-[#E30B5C]" />}
            {editingId ? 'Edit Project' : 'Add New Project'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-[#F7E7CE]/75 hover:text-[#E30B5C]"
            >
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
          )}
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Project Title *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g., E-Commerce MERN Platform"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Short Description *
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Concise summary shown on the project card..."
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Detailed Description (Modal)
          </label>
          <textarea
            rows={3}
            value={form.longDescription}
            onChange={(e) => setForm((p) => ({ ...p, longDescription: e.target.value }))}
            placeholder="Architecture, highlights, and technical details..."
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Category
            </label>
            <input
              type="text"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              placeholder="Full-Stack"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
          </div>

          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Visibility Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] focus:border-[#E30B5C] focus:outline-none"
            >
              <option value="published">Published (Public)</option>
              <option value="draft">Draft (Private)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Technologies Used (comma-separated)
          </label>
          <input
            type="text"
            value={form.technologies}
            onChange={(e) => setForm((p) => ({ ...p, technologies: e.target.value }))}
            placeholder="React, Node.js, Express, MongoDB"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              GitHub URL
            </label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
              placeholder="https://github.com/..."
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
          </div>

          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Live Demo URL
            </label>
            <input
              type="url"
              value={form.liveUrl}
              onChange={(e) => setForm((p) => ({ ...p, liveUrl: e.target.value }))}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Project Image (JPG / PNG / WEBP)
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-[#F7E7CE]/35 bg-[#002816] px-4 py-3 text-xs text-[#F7E7CE] hover:border-[#E30B5C]">
            <ImagePlus className="h-4 w-4 text-[#E30B5C]" />
            <span className="truncate">{imageFile ? imageFile.name : 'Choose project screenshot...'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="cyber-btn-primary w-full rounded-xl py-3 text-sm font-bold disabled:opacity-60"
        >
          {saving ? 'Saving...' : editingId ? 'Save Project Changes' : 'Create Project'}
        </button>
      </form>

      {/* Existing Projects List */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
            <FolderGit2 className="h-5 w-5 text-[#E30B5C]" />
            Managed Projects ({projects.length})
          </h3>
        </div>

        {projects.length === 0 ? (
          <div className="cyber-card rounded-2xl p-8 text-center text-sm text-[#F7E7CE]/70">
            No projects in MongoDB yet. Use the form on the left to add your first project.
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project._id}
              className="cyber-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                {project.imageUrl ? (
                  <img
                    src={apiUrl(project.imageUrl)}
                    alt={project.title}
                    className="h-16 w-24 shrink-0 rounded-xl border border-[#F7E7CE]/25 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-[#F7E7CE]/20 bg-[#002816] text-[#F7E7CE]/45">
                    <FolderGit2 className="h-6 w-6" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display font-bold text-[#F7E7CE]">{project.title}</h4>
                    <span
                      className={`font-mono-tech rounded-full px-2.5 py-0.5 text-[10px] uppercase ${
                        project.status === 'published'
                          ? 'border border-[#F7E7CE]/40 bg-[#003b21] text-[#F7E7CE]'
                          : 'border border-[#E30B5C]/45 bg-[#E30B5C]/15 text-[#F7E7CE]'
                      }`}
                    >
                      {project.status || 'published'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#F7E7CE]/70">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(project)}
                  title={project.status === 'published' ? 'Move to Draft' : 'Publish'}
                  className="cyber-btn-outline inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  {project.status === 'published' ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-[#E30B5C]" /> Draft
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5 text-[#E30B5C]" /> Publish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(project)}
                  className="cyber-btn-outline inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#E30B5C]" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E30B5C]/45 bg-[#E30B5C]/15 px-3 py-2 text-xs font-semibold text-[#F7E7CE] hover:border-[#E30B5C]"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[#E30B5C]" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
