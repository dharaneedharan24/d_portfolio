import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Atom,
  Code2,
  Cpu,
  Database,
  Layers,
  Palette,
  Server,
  ShieldCheck,
  Sparkles,
  Table2,
  Terminal,
} from 'lucide-react';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { MagneticCard } from '../effects/MagneticCard.jsx';

const ICON_MAP = {
  cpu: Cpu,
  terminal: Terminal,
  code: Code2,
  palette: Palette,
  sparkles: Sparkles,
  atom: Atom,
  server: Server,
  database: Database,
  table: Table2,
  layers: Layers,
  security: ShieldCheck,
};

export function SkillsSection({ skills = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category).filter(Boolean)));
    return ['All', ...unique];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'All') return skills;
    return skills.filter((skill) => skill.category === selectedCategory);
  }, [skills, selectedCategory]);

  return (
    <section id="skills" className="relative z-10 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Capabilities // Tech Matrix"
          title="Technical"
          highlight="Skills"
          subtitle="Core languages, frameworks, databases, and full-stack engineering capabilities."
        />

        {skills.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="cyber-card mx-auto max-w-xl rounded-2xl p-10 text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#E30B5C]">
              <Code2 className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#F7E7CE]">
              Skills Will Be Added Soon
            </h3>
            <p className="mt-2 text-sm text-[#F7E7CE]/70">
              Verified technical skills are being curated and will appear here shortly.
            </p>
          </motion.div>
        ) : (
          <>
            {/* Category Filter Pills */}
            {categories.length > 1 && (
              <div className="mb-10 flex flex-wrap justify-center gap-2">
                {categories.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-full px-4 py-1.5 font-mono-tech text-xs uppercase tracking-wider transition ${
                        active
                          ? 'bg-[#E30B5C] font-bold text-[#F7E7CE] shadow-[0_0_18px_rgba(227,11,92,0.45)]'
                          : 'border border-[#F7E7CE]/25 bg-[#002e1a]/80 text-[#F7E7CE]/75 hover:border-[#E30B5C]/65 hover:text-[#E30B5C]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Skills Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {filteredSkills.map((skill, index) => {
                const Icon = ICON_MAP[skill.iconKey] || Code2;
                const level = Number(skill.level || 85);

                return (
                  <motion.div
                    key={skill._id || skill.name}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.35) }}
                  >
                    <MagneticCard className="h-full" maxShift={5} maxTilt={7}>
                      <div className="cyber-card group flex h-full flex-col justify-between rounded-2xl p-5">
                        <div>
                          <div className="mb-4 flex items-center justify-between">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#F7E7CE] transition-all duration-300 group-hover:scale-110 group-hover:border-[#E30B5C]/70 group-hover:text-[#E30B5C] group-hover:shadow-[0_0_18px_rgba(227,11,92,0.28)]">
                              <Icon className="h-5 w-5" />
                            </span>
                            <span className="font-mono-tech rounded-md border border-[#F7E7CE]/25 bg-[#002816] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#F7E7CE]/80">
                              {skill.category}
                            </span>
                          </div>

                          <h3 className="font-display text-lg font-bold text-[#F7E7CE] transition-colors group-hover:text-[#E30B5C]">
                            {skill.name}
                          </h3>

                          {skill.tagline && (
                            <p className="mt-2 text-xs leading-relaxed text-[#F7E7CE]/70">
                              {skill.tagline}
                            </p>
                          )}
                        </div>

                        <div className="mt-5">
                          <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[11px]">
                            <span className="text-[#F7E7CE]/65">PROFICIENCY</span>
                            <span className="text-[#E30B5C]">{level}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#002414]">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${level}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.8, delay: 0.15 }}
                              className="h-full rounded-full bg-gradient-to-r from-[#F7E7CE] to-[#E30B5C] shadow-[0_0_10px_rgba(227,11,92,0.45)]"
                            />
                          </div>
                        </div>
                      </div>
                    </MagneticCard>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
