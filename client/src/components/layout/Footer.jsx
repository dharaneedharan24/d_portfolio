import { Github, Linkedin, Mail, Shield, Terminal } from 'lucide-react';

export function Footer({ profile }) {
  const social = profile?.socialLinks || {};

  return (
    <footer className="relative z-10 border-t border-[#F7E7CE]/20 bg-[#002816]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F7E7CE]/35 bg-[#00361e] text-[#F7E7CE]">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-semibold tracking-wide text-[#F7E7CE]">
              {profile?.fullName || 'DHARANEEDHARAN B'}
            </p>
            <p className="font-mono-tech text-xs text-[#F7E7CE]/70">
              Developed by <span className="text-[#E30B5C]">mindstack</span>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-[#F7E7CE]/70">
          <a href="#home" className="transition hover:text-[#E30B5C]">
            Home
          </a>
          <a href="#about" className="transition hover:text-[#E30B5C]">
            About
          </a>
          <a href="#skills" className="transition hover:text-[#E30B5C]">
            Skills
          </a>
          <a href="#projects" className="transition hover:text-[#E30B5C]">
            Projects
          </a>
          <a href="#certificates" className="transition hover:text-[#E30B5C]">
            Certificates
          </a>
          <a href="#contact" className="transition hover:text-[#E30B5C]">
            Contact
          </a>
        </div>

        <div className="flex items-center gap-3">
          {social.github && (
            <a
              href={social.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F7E7CE]/25 bg-[#00361e] text-[#F7E7CE] transition hover:border-[#E30B5C]/70 hover:text-[#E30B5C]"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
          {social.linkedin && (
            <a
              href={social.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F7E7CE]/25 bg-[#00361e] text-[#F7E7CE] transition hover:border-[#E30B5C]/70 hover:text-[#E30B5C]"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {social.email && (
            <a
              href={`mailto:${social.email}`}
              aria-label="Email"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F7E7CE]/25 bg-[#00361e] text-[#F7E7CE] transition hover:border-[#E30B5C]/70 hover:text-[#E30B5C]"
            >
              <Mail className="h-4 w-4" />
            </a>
          )}
          <a
            href="/admin"
            title="Reserved Admin Portal"
            aria-label="Admin Portal"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#F7E7CE]/20 bg-[#002e1a] text-[#F7E7CE]/65 transition hover:border-[#E30B5C]/65 hover:text-[#E30B5C]"
          >
            <Shield className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
