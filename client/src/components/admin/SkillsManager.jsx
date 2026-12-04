import { useState } from 'react';
import { Code2, Edit3, Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../api/client.js';

const EMPTY_SKILL = {
  name: '',
  category: 'Frontend',
  level: 85,
  tagline: '',
  iconKey: 'code',
  order: 0,
};

const CATEGORIES = ['Systems', 'Frontend', 'Backend', 'Database', 'Architecture'];
const ICON_OPTIONS = ['code', 'cpu', 'terminal', 'palette', 'sparkles', 'atom', 'server', 'database', 'table', 'layers'];

export function SkillsManager({ skills = [], token, onRefresh, onNotify }) {
  const [form, setForm] = useState(EMPTY_SKILL);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm(EMPTY_SKILL);
    setEditingId(null);
  };

  const handleEdit = (skill) => {
    setEditingId(skill._id);
    setForm({
      name: skill.name || '',
      category: skill.category || 'Frontend',
      level: skill.level ?? 85,
      tagline: skill.tagline || '',
      iconKey: skill.iconKey || 'code',
      order: skill.order ?? 0,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      const payload = {
        ...form,
        level: Number(form.level),
        order: Number(form.order),
      };

      if (editingId) {
        await apiRequest(`/api/admin/skills/${editingId}`, {
          method: 'PUT',
          token,
          body: payload,
        });
        onNotify('success', 'Skill updated.');
      } else {
        await apiRequest('/api/admin/skills', {
          method: 'POST',
          token,
          body: payload,
        });
        onNotify('success', 'Skill added to MongoDB.');
      }
      resetForm();
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (skill) => {
    if (!window.confirm(`Remove skill "${skill.name}"?`)) return;
    try {
      await apiRequest(`/api/admin/skills/${skill._id}`, {
        method: 'DELETE',
        token,
      });
      if (editingId === skill._id) resetForm();
      onNotify('success', 'Skill removed.');
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form onSubmit={handleSubmit} className="cyber-card space-y-4 rounded-2xl p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
            {editingId ? <Edit3 className="h-4 w-4 text-[#E30B5C]" /> : <Plus className="h-4 w-4 text-[#E30B5C]" />}
            {editingId ? 'Edit Skill' : 'Add Skill'}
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
            Skill Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="e.g., React, Node.js, MongoDB"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] focus:border-[#E30B5C] focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Icon
            </label>
            <select
              value={form.iconKey}
              onChange={(e) => setForm((p) => ({ ...p, iconKey: e.target.value }))}
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] focus:border-[#E30B5C] focus:outline-none"
            >
              {ICON_OPTIONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Proficiency ({form.level}%)
            </label>
            <input
              type="range"
              min="10"
              max="100"
              value={form.level}
              onChange={(e) => setForm((p) => ({ ...p, level: Number(e.target.value) }))}
              className="w-full accent-[#E30B5C]"
            />
          </div>

          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Display Order
            </label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) }))}
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2 text-sm text-[#F7E7CE] focus:border-[#E30B5C] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Short Tagline (Optional)
          </label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
            placeholder="Brief description of experience..."
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="cyber-btn-primary w-full rounded-xl py-3 text-sm font-bold disabled:opacity-60"
        >
          {saving ? 'Saving...' : editingId ? 'Update Skill' : 'Add Skill'}
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
          <Code2 className="h-5 w-5 text-[#E30B5C]" />
          Managed Skills ({skills.length})
        </h3>

        {skills.length === 0 ? (
          <div className="cyber-card rounded-2xl p-8 text-center text-sm text-[#F7E7CE]/70">
            No skills added yet. Add your verified skills using the form.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {skills.map((skill) => (
              <div
                key={skill._id}
                className="cyber-card flex items-center justify-between gap-3 rounded-2xl p-4"
              >
                <div className="min-w-0">
                  <p className="font-display truncate font-bold text-[#F7E7CE]">{skill.name}</p>
                  <p className="font-mono-tech text-[11px] text-[#F7E7CE]/75">
                    {skill.category} • <span className="text-[#E30B5C]">{skill.level}%</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(skill)}
                    className="cyber-btn-outline rounded-lg p-2 text-xs"
                    aria-label={`Edit ${skill.name}`}
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[#E30B5C]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(skill)}
                    className="rounded-lg border border-[#E30B5C]/45 bg-[#E30B5C]/15 p-2 text-[#E30B5C]"
                    aria-label={`Delete ${skill.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
