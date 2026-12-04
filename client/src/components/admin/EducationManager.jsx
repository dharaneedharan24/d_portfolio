import { useEffect, useState } from 'react';
import { GraduationCap, Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client.js';

const EMPTY_EDU = {
  degree: '',
  institution: '',
  location: '',
  period: '',
  highlight: '',
};

export function EducationManager({ profile, token, onRefresh, onNotify }) {
  const [college, setCollege] = useState({
    name: '',
    department: '',
    location: '',
    period: '',
    status: '',
  });
  const [educationList, setEducationList] = useState([]);
  const [newEdu, setNewEdu] = useState(EMPTY_EDU);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setCollege({
      name: profile.college?.name || '',
      department: profile.college?.department || '',
      location: profile.college?.location || '',
      period: profile.college?.period || '',
      status: profile.college?.status || '',
    });
    setEducationList(profile.education || []);
  }, [profile]);

  const persistEducation = async (nextCollege, nextEducation, successMsg) => {
    try {
      setSaving(true);
      await apiRequest('/api/admin/profile', {
        method: 'PUT',
        token,
        body: {
          college: nextCollege,
          education: nextEducation,
        },
      });
      onNotify('success', successMsg);
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCollege = (event) => {
    event.preventDefault();
    persistEducation(college, educationList, 'College details saved in MongoDB.');
  };

  const handleAddEducation = async (event) => {
    event.preventDefault();
    if (!newEdu.degree.trim() || !newEdu.institution.trim() || !newEdu.period.trim()) {
      onNotify('error', 'Degree, institution, and period are required.');
      return;
    }

    const nextList = [
      ...educationList,
      {
        degree: newEdu.degree.trim(),
        institution: newEdu.institution.trim(),
        location: newEdu.location.trim(),
        period: newEdu.period.trim(),
        highlights: newEdu.highlight.trim() ? [newEdu.highlight.trim()] : [],
      },
    ];
    setNewEdu(EMPTY_EDU);
    await persistEducation(college, nextList, 'Education entry added.');
  };

  const handleDeleteEducation = async (index) => {
    const nextList = educationList.filter((_, i) => i !== index);
    await persistEducation(college, nextList, 'Education entry removed.');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* College Details */}
      <form
        onSubmit={handleSaveCollege}
        className="cyber-card space-y-4 rounded-2xl p-6 lg:col-span-5"
      >
        <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
          <GraduationCap className="h-5 w-5 text-[#E30B5C]" />
          College Details
        </h2>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            College / Institution Name
          </label>
          <input
            type="text"
            value={college.name}
            onChange={(e) => setCollege((p) => ({ ...p, name: e.target.value }))}
            placeholder="Your actual college name"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Department
          </label>
          <input
            type="text"
            value={college.department}
            onChange={(e) => setCollege((p) => ({ ...p, department: e.target.value }))}
            placeholder="Computer Science and Engineering"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Period
            </label>
            <input
              type="text"
              value={college.period}
              onChange={(e) => setCollege((p) => ({ ...p, period: e.target.value }))}
              placeholder="2023 – 2027"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
          </div>

          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Location
            </label>
            <input
              type="text"
              value={college.location}
              onChange={(e) => setCollege((p) => ({ ...p, location: e.target.value }))}
              placeholder="City, State"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Academic Status Badge
          </label>
          <input
            type="text"
            value={college.status}
            onChange={(e) => setCollege((p) => ({ ...p, status: e.target.value }))}
            placeholder="B.E. CSE Student"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="cyber-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60"
        >
          <Save className="h-4 w-4 text-[#E30B5C]" />
          Save College Details
        </button>
      </form>

      {/* Education Timeline */}
      <div className="space-y-5 lg:col-span-7">
        <form onSubmit={handleAddEducation} className="cyber-card space-y-4 rounded-2xl p-6">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
            <Plus className="h-4 w-4 text-[#E30B5C]" />
            Add Education Entry
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={newEdu.degree}
              onChange={(e) => setNewEdu((p) => ({ ...p, degree: e.target.value }))}
              placeholder="Degree / Qualification *"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
            <input
              type="text"
              required
              value={newEdu.institution}
              onChange={(e) => setNewEdu((p) => ({ ...p, institution: e.target.value }))}
              placeholder="Institution Name *"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
            <input
              type="text"
              required
              value={newEdu.period}
              onChange={(e) => setNewEdu((p) => ({ ...p, period: e.target.value }))}
              placeholder="Period (e.g., 2023 – 2027) *"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
            <input
              type="text"
              value={newEdu.location}
              onChange={(e) => setNewEdu((p) => ({ ...p, location: e.target.value }))}
              placeholder="Location (Optional)"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
          </div>

          <input
            type="text"
            value={newEdu.highlight}
            onChange={(e) => setNewEdu((p) => ({ ...p, highlight: e.target.value }))}
            placeholder="Highlight / Coursework / CGPA (Optional)"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />

          <button
            type="submit"
            disabled={saving}
            className="cyber-btn-outline inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
          >
            <Plus className="h-4 w-4 text-[#E30B5C]" />
            Add Education
          </button>
        </form>

        <div className="space-y-3">
          {educationList.length === 0 ? (
            <div className="cyber-card rounded-2xl p-6 text-center text-sm text-[#F7E7CE]/70">
              No education timeline entries added yet.
            </div>
          ) : (
            educationList.map((item, idx) => (
              <div
                key={item._id || `${item.degree}-${idx}`}
                className="cyber-card flex items-start justify-between gap-4 rounded-2xl p-4"
              >
                <div>
                  <p className="font-display font-bold text-[#F7E7CE]">{item.degree}</p>
                  <p className="text-xs text-[#F7E7CE]/75">
                    {item.institution} • <span className="text-[#E30B5C]">{item.period}</span>
                  </p>
                  {item.highlights?.[0] && (
                    <p className="mt-1 text-xs text-[#F7E7CE]/65">{item.highlights[0]}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteEducation(idx)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E30B5C]/45 bg-[#E30B5C]/15 px-3 py-1.5 text-xs font-semibold text-[#F7E7CE]"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[#E30B5C]" /> Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
