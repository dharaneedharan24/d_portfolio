import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Code2,
  FileText,
  FolderGit2,
  GraduationCap,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { ProjectsManager } from '../components/admin/ProjectsManager.jsx';
import { CertificatesManager } from '../components/admin/CertificatesManager.jsx';
import { ProfileManager } from '../components/admin/ProfileManager.jsx';
import { EducationManager } from '../components/admin/EducationManager.jsx';
import { SkillsManager } from '../components/admin/SkillsManager.jsx';
import { ResumeManager } from '../components/admin/ResumeManager.jsx';
import { MessagesManager } from '../components/admin/MessagesManager.jsx';

const TOKEN_STORAGE_KEY = 'portfolio_admin_jwt';

const TABS = [
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'profile', label: 'Profile', icon: UserCheck },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'messages', label: 'Messages', icon: Mail },
];

export function AdminRoutePage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState('projects');
  const [dashboard, setDashboard] = useState({
    profile: null,
    skills: [],
    projects: [],
    certificates: [],
    messages: [],
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [notice, setNotice] = useState({ type: 'idle', text: '' });
  const [loading, setLoading] = useState(Boolean(token));
  const [submitting, setSubmitting] = useState(false);

  const notify = useCallback((type, text) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev.text === text ? { type: 'idle', text: '' } : prev));
    }, 4500);
  }, []);

  const loadDashboard = useCallback(async (activeToken) => {
    const [me, data] = await Promise.all([
      apiRequest('/api/auth/me', { token: activeToken }),
      apiRequest('/api/admin/dashboard', { token: activeToken }),
    ]);
    setAdminUser(me.user);
    setDashboard({
      profile: data.profile || null,
      skills: data.skills || [],
      projects: data.projects || [],
      certificates: data.certificates || [],
      messages: data.messages || [],
    });
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const init = async () => {
      try {
        setLoading(true);
        setAuthError('');
        await loadDashboard(token);
      } catch (error) {
        if (!cancelled) {
          if (error.status === 401 || error.status === 403) {
            sessionStorage.removeItem(TOKEN_STORAGE_KEY);
            setToken('');
            setAdminUser(null);
            setAuthError(error.message || 'Session expired. Please sign in again.');
          } else {
            setAuthError(error.message || 'Unable to load admin dashboard.');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [token, loadDashboard]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthError('');

    try {
      setSubmitting(true);
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      sessionStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      setToken(res.token);
      setAdminUser(res.user);
      setPassword('');
    } catch (error) {
      setAuthError(error.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setAdminUser(null);
    setDashboard({ profile: null, skills: [], projects: [], certificates: [], messages: [] });
  };

  return (
    <div className="relative z-10 min-h-screen bg-transparent px-4 py-8 text-[#F7E7CE] sm:px-6 lg:px-8">
      <div className="cyber-grid-bg pointer-events-none fixed inset-0 z-0 opacity-60" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Top Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="cyber-btn-outline inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4 text-[#E30B5C]" />
            View Public Portfolio
          </Link>

          <div className="flex items-center gap-3">
            <span className="font-mono-tech rounded-full border border-[#F7E7CE]/30 bg-[#002e1a] px-3 py-1 text-[11px] uppercase tracking-wider text-[#F7E7CE]">
              Private Admin Console
            </span>
            {adminUser && (
              <button
                type="button"
                onClick={handleLogout}
                className="cyber-btn-outline inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                <LogOut className="h-4 w-4 text-[#E30B5C]" />
                Sign Out
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="cyber-card mx-auto mt-20 max-w-md rounded-2xl p-10 text-center">
            <p className="font-mono-tech text-xs uppercase tracking-widest text-[#F7E7CE]">
              Verifying JWT Session...
            </p>
          </div>
        ) : !adminUser ? (
          <div className="cyber-card mx-auto mt-16 max-w-md rounded-2xl p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F7E7CE]/35 bg-[#00361e] text-[#E30B5C]">
                <Lock className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-xl font-bold text-[#F7E7CE]">
                  Private Admin Login
                </h1>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F7E7CE]/70">
                  JWT + Role-Protected Access
                </p>
              </div>
            </div>

            <p className="mb-6 text-xs leading-relaxed text-[#F7E7CE]/75">
              Sign in with your administrator credentials to manage projects, certificates, profile,
              skills, education, resume, and contact messages.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="font-mono-tech mb-1.5 block text-xs uppercase tracking-wider text-[#F7E7CE]"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@domain.com"
                  className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-4 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="font-mono-tech mb-1.5 block text-xs uppercase tracking-wider text-[#F7E7CE]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-4 py-2.5 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 focus:border-[#E30B5C] focus:outline-none"
                />
              </div>

              {authError && (
                <p className="rounded-xl border border-[#E30B5C]/55 bg-[#E30B5C]/15 px-3.5 py-2 text-xs text-[#F7E7CE]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="cyber-btn-primary w-full rounded-xl py-3 text-sm font-bold tracking-wide disabled:opacity-60"
              >
                {submitting ? 'Authenticating...' : 'Authenticate Admin'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Admin Header & Quick Stats */}
            <div className="cyber-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F7E7CE]/40 bg-[#00361e] text-[#E30B5C]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h1 className="font-display text-xl font-bold text-[#F7E7CE] sm:text-2xl">
                    Admin Content Control Center
                  </h1>
                  <p className="font-mono-tech text-xs text-[#F7E7CE]/75">
                    Signed in as {adminUser.name} ({adminUser.email})
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 font-mono-tech text-xs">
                <span className="rounded-xl border border-[#F7E7CE]/25 bg-[#002816] px-3 py-1.5 text-[#F7E7CE]">
                  Projects: <strong className="text-[#E30B5C]">{dashboard.projects.length}</strong>
                </span>
                <span className="rounded-xl border border-[#F7E7CE]/25 bg-[#002816] px-3 py-1.5 text-[#F7E7CE]">
                  Certificates:{' '}
                  <strong className="text-[#E30B5C]">{dashboard.certificates.length}</strong>
                </span>
                <span className="rounded-xl border border-[#F7E7CE]/25 bg-[#002816] px-3 py-1.5 text-[#F7E7CE]">
                  Skills: <strong className="text-[#E30B5C]">{dashboard.skills.length}</strong>
                </span>
                <span className="rounded-xl border border-[#F7E7CE]/25 bg-[#002816] px-3 py-1.5 text-[#F7E7CE]">
                  Messages: <strong className="text-[#E30B5C]">{dashboard.messages.length}</strong>
                </span>
              </div>
            </div>

            {/* Notification Toast */}
            {notice.type !== 'idle' && (
              <div
                role="status"
                className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                  notice.type === 'success'
                    ? 'border-[#F7E7CE]/45 bg-[#00361e] text-[#F7E7CE]'
                    : 'border-[#E30B5C]/55 bg-[#E30B5C]/15 text-[#F7E7CE]'
                }`}
              >
                {notice.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E30B5C]" />}
                <span>{notice.text}</span>
              </div>
            )}

            {/* Tab Bar */}
            <div className="flex flex-wrap gap-2 rounded-2xl border border-[#F7E7CE]/20 bg-[#002b18]/85 p-2 backdrop-blur-xl">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#E30B5C] text-[#F7E7CE] shadow-[0_0_18px_rgba(227,11,92,0.35)]'
                        : 'text-[#F7E7CE]/75 hover:bg-[#F7E7CE]/10 hover:text-[#F7E7CE]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Active Tab Content */}
            {activeTab === 'projects' && (
              <ProjectsManager
                projects={dashboard.projects}
                token={token}
                onRefresh={() => loadDashboard(token)}
                onNotify={notify}
              />
            )}
            {activeTab === 'certificates' && (
              <CertificatesManager
                certificates={dashboard.certificates}
                token={token}
                onRefresh={() => loadDashboard(token)}
                onNotify={notify}
              />
            )}
            {activeTab === 'profile' && (
              <ProfileManager
                profile={dashboard.profile}
                token={token}
                onRefresh={() => loadDashboard(token)}
                onNotify={notify}
              />
            )}
            {activeTab === 'education' && (
              <EducationManager
                profile={dashboard.profile}
                token={token}
                onRefresh={() => loadDashboard(token)}
                onNotify={notify}
              />
            )}
            {activeTab === 'skills' && (
              <SkillsManager
                skills={dashboard.skills}
                token={token}
                onRefresh={() => loadDashboard(token)}
                onNotify={notify}
              />
            )}
            {activeTab === 'resume' && (
              <ResumeManager
                profile={dashboard.profile}
                token={token}
                onRefresh={() => loadDashboard(token)}
                onNotify={notify}
              />
            )}
            {activeTab === 'messages' && (
              <MessagesManager
                messages={dashboard.messages}
                token={token}
                onRefresh={() => loadDashboard(token)}
                onNotify={notify}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
