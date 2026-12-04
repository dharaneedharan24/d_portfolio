import { AlertTriangle, RefreshCw } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData.js';
import { Navbar } from '../components/layout/Navbar.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { HeroSection } from '../components/sections/HeroSection.jsx';
import { AboutSection } from '../components/sections/AboutSection.jsx';
import { SkillsSection } from '../components/sections/SkillsSection.jsx';
import { ProjectsSection } from '../components/sections/ProjectsSection.jsx';
import { CertificatesSection } from '../components/sections/CertificatesSection.jsx';
import { ContactSection } from '../components/sections/ContactSection.jsx';

export function PortfolioPage() {
  const { profile, skills, projects, certificates, loading, error, refetch } = usePortfolioData();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-transparent text-[#F7E7CE]">
      {/* Subtle Luxury Grid & Ambient Radial Glow */}
      <div className="cyber-grid-bg pointer-events-none fixed inset-0 z-0 opacity-70" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 left-1/2 z-0 h-[540px] w-[780px] -translate-x-1/2 rounded-full bg-[#F7E7CE]/[0.06] blur-[140px]"
      />

      <Navbar />

      {error && (
        <div className="relative z-20 mx-auto mt-24 max-w-2xl px-4">
          <div className="cyber-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border-[#E30B5C]/45 p-4 text-sm text-[#F7E7CE]">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#E30B5C]" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={refetch}
              className="cyber-btn-outline inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <main className="relative z-10 flex min-h-screen items-center justify-center px-4">
          <div className="cyber-card flex flex-col items-center gap-4 rounded-2xl px-8 py-7 text-center">
            <span className="h-10 w-10 animate-spin rounded-full border-2 border-[#F7E7CE]/25 border-t-[#E30B5C]" />
            <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F7E7CE]">
              Initializing Portfolio...
            </p>
          </div>
        </main>
      ) : (
        <main>
          <HeroSection profile={profile} />
          <AboutSection profile={profile} />
          <SkillsSection skills={skills} />
          <ProjectsSection projects={projects} />
          <CertificatesSection certificates={certificates} />
          <ContactSection profile={profile} />
        </main>
      )}

      <Footer profile={profile} />
    </div>
  );
}
