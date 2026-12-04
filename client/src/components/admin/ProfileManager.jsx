import { useEffect, useState } from 'react';
import { ImagePlus, Save, UserCheck } from 'lucide-react';
import { apiRequest, apiUrl } from '../../api/client.js';

export function ProfileManager({ profile, token, onRefresh, onNotify }) {
  const [form, setForm] = useState({
    fullName: '',
    degree: '',
    roles: '',
    tagline: '',
    bio: '',
    technicalInterests: '',
    github: '',
    linkedin: '',
    email: '',
    location: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setForm({
      fullName: profile.fullName || '',
      degree: profile.degree || '',
      roles: (profile.roles || []).join(', '),
      tagline: profile.tagline || '',
      bio: profile.bio || '',
      technicalInterests: (profile.technicalInterests || []).join(', '),
      github: profile.socialLinks?.github || '',
      linkedin: profile.socialLinks?.linkedin || '',
      email: profile.socialLinks?.email || '',
      location: profile.socialLinks?.location || '',
    });
  }, [profile]);

  const handleSave = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      await apiRequest('/api/admin/profile', {
        method: 'PUT',
        token,
        body: {
          fullName: form.fullName.trim(),
          degree: form.degree.trim(),
          roles: form.roles
            .split(',')
            .map((r) => r.trim())
            .filter(Boolean),
          tagline: form.tagline.trim(),
          bio: form.bio.trim(),
          technicalInterests: form.technicalInterests
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          socialLinks: {
            github: form.github.trim(),
            linkedin: form.linkedin.trim(),
            email: form.email.trim(),
            location: form.location.trim(),
          },
        },
      });
      onNotify('success', 'Personal profile information saved in MongoDB.');
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setUploadingPhoto(true);
      const fd = new FormData();
      fd.append('photo', file);
      await apiRequest('/api/admin/profile/photo', {
        method: 'POST',
        token,
        body: fd,
      });
      onNotify('success', 'Profile photo updated.');
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="cyber-card space-y-6 rounded-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F7E7CE]/20 pb-5">
        <div className="flex items-center gap-3">
          <UserCheck className="h-5 w-5 text-[#E30B5C]" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#F7E7CE]">
              Personal Information &amp; Social Links
            </h2>
            <p className="text-xs text-[#F7E7CE]/70">
              Controls the Hero, About biography, Technical Interests, and Contact links.
            </p>
          </div>
        </div>

        <label className="cyber-btn-outline inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold">
          <ImagePlus className="h-4 w-4 text-[#E30B5C]" />
          {uploadingPhoto ? 'Uploading Photo...' : 'Upload New Photo'}
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </label>
      </div>

      {profile?.photoUrl && (
        <div className="flex items-center gap-4 rounded-xl border border-[#F7E7CE]/20 bg-[#002816] p-3.5">
          <img
            src={apiUrl(profile.photoUrl)}
            alt={profile.fullName}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="h-14 w-14 rounded-xl border border-[#F7E7CE]/40 object-cover"
          />
          <div>
            <p className="font-mono-tech text-xs text-[#E30B5C]">Current Photo Source</p>
            <p className="text-xs text-[#F7E7CE]/75">{profile.photoUrl}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Degree / Title *
          </label>
          <input
            type="text"
            required
            value={form.degree}
            onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] focus:border-[#E30B5C] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Roles (comma-separated)
          </label>
          <input
            type="text"
            value={form.roles}
            onChange={(e) => setForm((p) => ({ ...p, roles: e.target.value }))}
            placeholder="Full-Stack Developer, Web Development"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Hero Tagline
          </label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
            placeholder="Curious learner and problem solver."
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
          Biography
        </label>
        <textarea
          rows={4}
          value={form.bio}
          onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
          placeholder="Write your genuine developer biography..."
          className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
        />
      </div>

      <div>
        <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
          Technical Interests (comma-separated)
        </label>
        <input
          type="text"
          value={form.technicalInterests}
          onChange={(e) => setForm((p) => ({ ...p, technicalInterests: e.target.value }))}
          placeholder="Full-Stack Web Engineering, MERN Stack, Cloud Architecture"
          className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            GitHub URL
          </label>
          <input
            type="url"
            value={form.github}
            onChange={(e) => setForm((p) => ({ ...p, github: e.target.value }))}
            placeholder="https://github.com/username"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={form.linkedin}
            onChange={(e) => setForm((p) => ({ ...p, linkedin: e.target.value }))}
            placeholder="https://www.linkedin.com/in/username"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Public Contact Email
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="you@domain.com"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Location
          </label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            placeholder="City, Country"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="cyber-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60"
      >
        <Save className="h-4 w-4 text-[#E30B5C]" />
        {saving ? 'Saving...' : 'Save Profile Changes'}
      </button>
    </form>
  );
}
