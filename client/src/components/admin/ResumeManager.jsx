import { useState } from 'react';
import { Download, FileText, FileUp, Trash2 } from 'lucide-react';
import { apiRequest, apiUrl } from '../../api/client.js';

export function ResumeManager({ profile, token, onRefresh, onNotify }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const hasResume = Boolean(profile?.resumeUrl);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file) {
      onNotify('error', 'Please choose a PDF file first.');
      return;
    }

    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('resume', file);
      await apiRequest('/api/admin/resume', {
        method: 'POST',
        token,
        body: fd,
      });
      setFile(null);
      onNotify('success', 'Resume PDF uploaded and linked.');
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Remove the uploaded resume PDF?')) return;
    try {
      await apiRequest('/api/admin/resume', {
        method: 'DELETE',
        token,
      });
      onNotify('success', 'Resume removed.');
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <form onSubmit={handleUpload} className="cyber-card space-y-4 rounded-2xl p-6">
        <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
          <FileUp className="h-5 w-5 text-[#E30B5C]" />
          Upload Resume (PDF)
        </h2>
        <p className="text-xs leading-relaxed text-[#F7E7CE]/75">
          Upload your latest PDF resume (max 10 MB). Once uploaded, the Download Resume button on
          the public Hero section becomes active automatically.
        </p>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-[#F7E7CE]/35 bg-[#002816] px-4 py-4 text-xs text-[#F7E7CE] hover:border-[#E30B5C]">
          <FileText className="h-4 w-4 text-[#E30B5C]" />
          <span className="truncate">{file ? file.name : 'Choose PDF file (.pdf)...'}</span>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>

        <button
          type="submit"
          disabled={uploading}
          className="cyber-btn-primary w-full rounded-xl py-3 text-sm font-bold disabled:opacity-60"
        >
          {uploading ? 'Uploading Resume...' : 'Upload Resume PDF'}
        </button>
      </form>

      <div className="cyber-card flex flex-col justify-between rounded-2xl p-6">
        <div>
          <h3 className="font-display text-lg font-bold text-[#F7E7CE]">Current Resume Status</h3>
          <p className="mt-2 font-mono-tech text-xs">
            Status:{' '}
            <span className={hasResume ? 'text-[#F7E7CE]' : 'text-[#E30B5C]'}>
              {hasResume ? 'ACTIVE & PUBLIC' : 'NOT UPLOADED'}
            </span>
          </p>
          {hasResume && (
            <p className="mt-2 break-all text-xs text-[#F7E7CE]/70">{profile.resumeUrl}</p>
          )}
        </div>

        {hasResume ? (
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={apiUrl('/api/portfolio/resume')}
              target="_blank"
              rel="noreferrer"
              className="cyber-btn-outline inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
            >
              <Download className="h-4 w-4 text-[#E30B5C]" />
              Download / Verify PDF
            </a>
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E30B5C]/45 bg-[#E30B5C]/15 px-4 py-2.5 text-xs font-semibold text-[#F7E7CE]"
            >
              <Trash2 className="h-4 w-4 text-[#E30B5C]" />
              Remove Resume
            </button>
          </div>
        ) : (
          <p className="mt-6 text-xs text-[#F7E7CE]/65">
            Public portfolio currently shows &ldquo;Resume Coming Soon&rdquo; until you upload a PDF.
          </p>
        )}
      </div>
    </div>
  );
}
