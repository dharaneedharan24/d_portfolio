import { useState } from 'react';
import {
  Award,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest, apiUrl } from '../../api/client.js';

const EMPTY_CERT = {
  title: '',
  issuer: '',
  issueDate: '',
  credentialId: '',
  category: 'Technical',
  status: 'published',
};

export function CertificatesManager({ certificates = [], token, onRefresh, onNotify }) {
  const [form, setForm] = useState(EMPTY_CERT);
  const [editingId, setEditingId] = useState(null);
  const [certFile, setCertFile] = useState(null);
  const [previewCert, setPreviewCert] = useState(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm(EMPTY_CERT);
    setEditingId(null);
    setCertFile(null);
  };

  const handleEdit = (cert) => {
    setEditingId(cert._id);
    setForm({
      title: cert.title || '',
      issuer: cert.issuer || '',
      issueDate: cert.issueDate || '',
      credentialId: cert.credentialId || '',
      category: cert.category || 'Technical',
      status: cert.status || 'published',
    });
    setCertFile(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!editingId && !certFile) {
      onNotify('error', 'Please select a JPG, PNG, or PDF certificate file.');
      return;
    }

    try {
      setSaving(true);
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('issuer', form.issuer);
      fd.append('issueDate', form.issueDate);
      fd.append('credentialId', form.credentialId);
      fd.append('category', form.category);
      fd.append('status', form.status);
      if (certFile) {
        fd.append('file', certFile);
      }

      if (editingId) {
        await apiRequest(`/api/admin/certificates/${editingId}`, {
          method: 'PUT',
          token,
          body: fd,
        });
        onNotify('success', 'Certificate updated in MongoDB.');
      } else {
        await apiRequest('/api/admin/certificates', {
          method: 'POST',
          token,
          body: fd,
        });
        onNotify('success', 'Certificate uploaded and saved in MongoDB.');
      }

      resetForm();
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (cert) => {
    const nextStatus = cert.status === 'published' ? 'draft' : 'published';
    try {
      await apiRequest(`/api/admin/certificates/${cert._id}`, {
        method: 'PUT',
        token,
        body: { status: nextStatus },
      });
      onNotify('success', `Certificate moved to ${nextStatus}.`);
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    }
  };

  const handleDelete = async (cert) => {
    if (!window.confirm(`Delete certificate "${cert.title}"?`)) return;
    try {
      await apiRequest(`/api/admin/certificates/${cert._id}`, {
        method: 'DELETE',
        token,
      });
      if (editingId === cert._id) resetForm();
      onNotify('success', 'Certificate deleted.');
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Upload / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="cyber-card space-y-4 rounded-2xl p-5 sm:p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
            {editingId ? <Edit3 className="h-4 w-4 text-[#E30B5C]" /> : <Plus className="h-4 w-4 text-[#E30B5C]" />}
            {editingId ? 'Edit Certificate' : 'Upload Certificate'}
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
            Certificate Title *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g., Full-Stack Web Development"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Issuing Organization *
          </label>
          <input
            type="text"
            required
            value={form.issuer}
            onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))}
            placeholder="e.g., Coursera / NPTEL / MongoDB University"
            className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Issue Date *
            </label>
            <input
              type="text"
              required
              value={form.issueDate}
              onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))}
              placeholder="e.g., December 2025"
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Category
            </label>
            <input
              type="text"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              placeholder="Technical"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
          </div>

          <div>
            <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
              Credential ID (Optional)
            </label>
            <input
              type="text"
              value={form.credentialId}
              onChange={(e) => setForm((p) => ({ ...p, credentialId: e.target.value }))}
              placeholder="CERT-12345"
              className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-3.5 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="font-mono-tech mb-1 block text-[11px] uppercase text-[#F7E7CE]">
            Certificate File (JPG, PNG, or PDF) {editingId ? '(Optional)' : '*'}
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-[#F7E7CE]/35 bg-[#002816] px-4 py-3 text-xs text-[#F7E7CE] hover:border-[#E30B5C]">
            <FileUp className="h-4 w-4 text-[#E30B5C]" />
            <span className="truncate">{certFile ? certFile.name : 'Select JPG, PNG, or PDF...'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setCertFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="cyber-btn-primary w-full rounded-xl py-3 text-sm font-bold disabled:opacity-60"
        >
          {saving ? 'Uploading...' : editingId ? 'Save Certificate Changes' : 'Upload Certificate'}
        </button>
      </form>

      {/* Certificates List */}
      <div className="space-y-4 lg:col-span-7">
        <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
          <Award className="h-5 w-5 text-[#E30B5C]" />
          Managed Certificates ({certificates.length})
        </h3>

        {certificates.length === 0 ? (
          <div className="cyber-card rounded-2xl p-8 text-center text-sm text-[#F7E7CE]/70">
            No certificates in MongoDB yet. Upload your first certificate on the left.
          </div>
        ) : (
          certificates.map((cert) => {
            const isPdf =
              cert.fileType === 'pdf' || String(cert.fileUrl || '').toLowerCase().endsWith('.pdf');

            return (
              <div
                key={cert._id}
                className="cyber-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  {isPdf ? (
                    <div className="flex h-16 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#002816] text-[#F7E7CE]">
                      <FileText className="h-6 w-6 text-[#E30B5C]" />
                      <span className="font-mono-tech mt-1 text-[9px]">PDF</span>
                    </div>
                  ) : (
                    <img
                      src={apiUrl(cert.thumbnailUrl)}
                      alt={cert.title}
                      className="h-16 w-24 shrink-0 rounded-xl border border-[#F7E7CE]/25 object-cover"
                    />
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display font-bold text-[#F7E7CE]">{cert.title}</h4>
                      <span
                        className={`font-mono-tech rounded-full px-2.5 py-0.5 text-[10px] uppercase ${
                          cert.status === 'published'
                            ? 'border border-[#F7E7CE]/40 bg-[#003b21] text-[#F7E7CE]'
                            : 'border border-[#E30B5C]/45 bg-[#E30B5C]/15 text-[#F7E7CE]'
                        }`}
                      >
                        {cert.status || 'published'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#F7E7CE]/75">
                      {cert.issuer} • {cert.issueDate}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    className="cyber-btn-outline inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#E30B5C]" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(cert)}
                    className="cyber-btn-outline inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    {cert.status === 'published' ? (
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
                    onClick={() => handleEdit(cert)}
                    className="cyber-btn-outline inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[#E30B5C]" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cert)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E30B5C]/45 bg-[#E30B5C]/15 px-3 py-2 text-xs font-semibold text-[#F7E7CE] hover:border-[#E30B5C]"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[#E30B5C]" /> Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Preview Modal */}
      {previewCert && (
        <div
          onClick={() => setPreviewCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#001a0e]/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cyber-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-6"
          >
            <button
              type="button"
              onClick={() => setPreviewCert(null)}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#F7E7CE]"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="font-display pr-10 text-xl font-bold text-[#F7E7CE]">
              {previewCert.title}
            </h3>
            <p className="mt-1 text-xs text-[#F7E7CE]/75">
              {previewCert.issuer} • {previewCert.issueDate}
            </p>
            <div className="mt-4 overflow-hidden rounded-xl border border-[#F7E7CE]/30 bg-[#002414]">
              {previewCert.fileType === 'pdf' ||
              String(previewCert.fileUrl || '').toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={apiUrl(previewCert.fileUrl)}
                  title={previewCert.title}
                  className="h-[460px] w-full"
                />
              ) : (
                <img
                  src={apiUrl(previewCert.fileUrl)}
                  alt={previewCert.title}
                  className="h-auto w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
