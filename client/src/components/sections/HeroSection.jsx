import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownRight,
  Code2,
  Download,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Sparkles,
} from 'lucide-react';
import { ProfilePortrait } from '../common/ProfilePortrait.jsx';
import { MagneticCard } from '../effects/MagneticCard.jsx';
import { apiUrl } from '../../api/client.js';

const DEFAULT_ROLES = ['Full-Stack Developer'];

export function HeroSection({ profile }) {
  const roles = profile?.roles?.length ? profile.roles : DEFAULT_ROLES;
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    setRoleIndex(0);
    if (roles.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [roles.length]);

  const fullName = profile?.fullName || 'DHARANEEDHARAN B';
  const degree = profile?.degree || 'B.E. Computer Science Engineering';
  const tagline = profile?.tagline || 'Full-Stack Developer';
  const social = profile?.socialLinks || {};
  const hasResume = Boolean(profile?.resumeUrl);
  const resumeHref = hasResume ? apiUrl('/api/portfolio/resume') : '';
  const hasSocials = Boolean(social.github || social.linkedin || social.email);

  return (
    <section
      id="home"
      className="relative z-10 flex min-h-screen items-center pt-28 pb-16 sm:pt-32 lg:pb-24"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Content Column */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#F7E7CE]/30 bg-[#002e1a]/85 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#E30B5C] shadow-[0_0_10px_#E30B5C]" />
            <span className="font-mono-tech text-xs font-medium uppercase tracking-[0.18em] text-[#F7E7CE]">
              {degree}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="font-display text-4xl font-bold tracking-tight text-[#F7E7CE] sm:text-5xl md:text-6xl xl:text-[64px] xl:leading-[1.05]"
          >
            <span className="font-mono-tech mb-3 block text-sm font-semibold uppercase tracking-[0.28em] text-[#E30B5C]">
              Hello, I&apos;m
            </span>
            <span className="cyber-glow-text bg-gradient-to-r from-[#FDF6EC] via-[#F7E7CE] to-[#e6c99f] bg-clip-text text-transparent">
              {fullName}
            </span>
          </motion.h1>

          {/* Animated Role Switcher */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mt-5 flex flex-wrap items-center gap-3"
          >
            <span className="font-mono-tech text-sm uppercase tracking-wider text-[#F7E7CE]/70">
              &gt;_ Role:
            </span>
            <div className="relative h-9 min-w-[220px] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={roles[roleIndex] || 'Full-Stack Developer'}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.32 }}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#F7E7CE]/30 bg-[#002e1a]/90 px-3.5 py-1 font-display text-base font-semibold text-[#F7E7CE] sm:text-lg"
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-[#E30B5C]" />
                  {roles[roleIndex] || 'Full-Stack Developer'}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Core Discipline Badges */}
          {roles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22 }}
              className="mt-5 flex flex-wrap gap-2.5"
            >
              {roles.map((role) => (
                <span
                  key={role}
                  className="rounded-full border border-[#F7E7CE]/25 bg-[#002e1a]/80 px-3.5 py-1 text-xs font-medium text-[#F7E7CE]/85"
                >
                  {role}
                </span>
              ))}
            </motion.div>
          )}

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-[#F7E7CE]/80 sm:text-lg"
          >
            {tagline}
          </motion.p>

          {/* Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticCard maxShift={4} maxTilt={4}>
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="cyber-btn-primary inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-bold tracking-wide"
              >
                Explore My Work
                <ArrowDownRight className="h-4 w-4 text-[#E30B5C]" />
              </a>
            </MagneticCard>

            {hasResume ? (
              <MagneticCard maxShift={4} maxTilt={4}>
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noreferrer"
                  download="Dharaneedharan_B_Resume.pdf"
                  className="cyber-btn-outline inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold tracking-wide"
                >
                  <Download className="h-4 w-4 text-[#E30B5C]" />
                  Download Resume
                </a>
              </MagneticCard>
            ) : (
              <span className="cyber-btn-outline inline-flex cursor-default items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold tracking-wide opacity-65">
                <Download className="h-4 w-4 text-[#F7E7CE]/70" />
                Resume Coming Soon
              </span>
            )}
          </motion.div>

          {/* Social Links (Only shown when configured) */}
          {hasSocials && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <span className="font-mono-tech mr-1 text-xs uppercase tracking-widest text-[#F7E7CE]/60">
                Connect //
              </span>
              {social.github && (
                <a
                  href={social.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub Profile"
                  className="cyber-card flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-medium text-[#F7E7CE] hover:text-[#E30B5C]"
                >
                  <Github className="h-4 w-4 text-[#E30B5C]" />
                  GitHub
                </a>
              )}
              {social.linkedin && (
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn Profile"
                  className="cyber-card flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-medium text-[#F7E7CE] hover:text-[#E30B5C]"
                >
                  <Linkedin className="h-4 w-4 text-[#E30B5C]" />
                  LinkedIn
                </a>
              )}
              {social.email && (
                <a
                  href={`mailto:${social.email}`}
                  aria-label="Send Email"
                  className="cyber-card flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-medium text-[#F7E7CE] hover:text-[#E30B5C]"
                >
                  <Mail className="h-4 w-4 text-[#E30B5C]" />
                  Email
                </a>
              )}
            </motion.div>
          )}
        </div>

        {/* Right Portrait Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[360px] sm:max-w-[400px] lg:col-span-5"
        >
          <MagneticCard maxShift={5} maxTilt={5}>
            <ProfilePortrait
              src={profile?.photoUrl ? apiUrl(profile.photoUrl) : '/images/profile.jpg'}
              alt={fullName}
              variant="hero"
            />
          </MagneticCard>

          {/* Floating Accent Badges */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="cyber-card absolute -left-3 top-8 hidden items-center gap-2 rounded-xl px-3 py-2 sm:flex"
          >
            <Code2 className="h-4 w-4 text-[#E30B5C]" />
            <span className="font-mono-tech text-xs text-[#F7E7CE]">Full-Stack Developer</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="cyber-card absolute -right-3 bottom-20 hidden items-center gap-2 rounded-xl px-3 py-2 sm:flex"
          >
            <GraduationCap className="h-4 w-4 text-[#E30B5C]" />
            <span className="font-mono-tech text-xs text-[#F7E7CE]">B.E. CSE</span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
