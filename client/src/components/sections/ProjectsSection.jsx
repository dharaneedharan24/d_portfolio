import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, FolderGit2, Github, Layers, X } from 'lucide-react';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { MagneticCard } from '../effects/MagneticCard.jsx';
import { apiUrl } from '../../api/client.js';

export function ProjectsSection({ projects = [] }) {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section id="projects" className="relative z-10 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Deployments // Portfolio"
          title="Featured"
          highlight="Projects"
          subtitle="Full-stack web applications and engineering builds published directly from MongoDB."
        />

        {projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="cyber-card mx-auto max-w-xl rounded-2xl p-10 text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#E30B5C]">
              <FolderGit2 className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#F7E7CE]">
              Projects Coming Soon
            </h3>
            <p className="mt-2 text-sm text-[#F7E7CE]/70">
              Real-world full-stack builds and case studies are being prepared and will be published here soon.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => {
              const imgSrc = project.imageUrl ? apiUrl(project.imageUrl) : '';

              return (
                <motion.article
                  key={project._id || project.slug || project.title}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className="h-full"
                >
                  <MagneticCard className="h-full" maxShift={5} maxTilt={5}>
                    <div className="cyber-card group flex h-full flex-col overflow-hidden rounded-2xl">
                      {/* Project Image */}
                      <div
                        onClick={() => setSelectedProject(project)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedProject(project);
                          }
                        }}
                        className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-[#F7E7CE]/20 bg-[#002816]"
                      >
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={project.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#002e1a] text-[#F7E7CE]/45">
                            <Layers className="h-12 w-12" />
                          </div>
                        )}

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002414] via-transparent to-transparent opacity-70" />

                        <span className="font-mono-tech absolute left-3 top-3 rounded-full border border-[#F7E7CE]/35 bg-[#002816]/85 px-3 py-1 text-[10px] uppercase tracking-wider text-[#F7E7CE] backdrop-blur-md">
                          {project.category || 'Full-Stack'}
                        </span>

                        <span className="font-mono-tech absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg border border-[#E30B5C]/45 bg-[#002816]/90 px-2.5 py-1 text-[11px] text-[#F7E7CE] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          Inspect <ArrowUpRight className="h-3.5 w-3.5 text-[#E30B5C]" />
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <h3
                            onClick={() => setSelectedProject(project)}
                            className="font-display cursor-pointer text-xl font-bold text-[#F7E7CE] transition-colors group-hover:text-[#E30B5C]"
                          >
                            {project.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#F7E7CE]/75">
                            {project.description}
                          </p>

                          {/* Tech Tags */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {(project.technologies || []).map((tech) => (
                              <span
                                key={tech}
                                className="font-mono-tech rounded-lg border border-[#F7E7CE]/25 bg-[#00331c] px-2.5 py-1 text-[11px] text-[#F7E7CE]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Links */}
                        {(project.githubUrl || project.liveUrl) && (
                          <div className="mt-6 flex items-center gap-3 border-t border-[#F7E7CE]/15 pt-4">
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="cyber-btn-outline inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                              >
                                <Github className="h-4 w-4 text-[#E30B5C]" />
                                GitHub
                              </a>
                            )}
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="cyber-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold"
                              >
                                <ExternalLink className="h-4 w-4 text-[#E30B5C]" />
                                Live Demo
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </MagneticCard>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Project Detail Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#001a0e]/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="cyber-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#F7E7CE] transition hover:border-[#E30B5C] hover:text-[#E30B5C]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-3 flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-[#E30B5C]">
                <FolderGit2 className="h-4 w-4" />
                {selectedProject.category || 'Project Architecture'}
              </div>

              <h3 className="font-display pr-10 text-2xl font-bold text-[#F7E7CE] sm:text-3xl">
                {selectedProject.title}
              </h3>

              {selectedProject.imageUrl && (
                <div className="mt-5 overflow-hidden rounded-xl border border-[#F7E7CE]/25 bg-[#002816]">
                  <img
                    src={apiUrl(selectedProject.imageUrl)}
                    alt={selectedProject.title}
                    className="h-auto w-full object-cover"
                  />
                </div>
              )}

              <p className="mt-5 text-sm leading-7 text-[#F7E7CE]/80 sm:text-base">
                {selectedProject.longDescription || selectedProject.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {(selectedProject.technologies || []).map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-tech rounded-lg border border-[#F7E7CE]/30 bg-[#00331c] px-3 py-1 text-xs text-[#F7E7CE]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {(selectedProject.githubUrl || selectedProject.liveUrl) && (
                <div className="mt-7 flex flex-wrap gap-3">
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="cyber-btn-outline inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                    >
                      <Github className="h-4 w-4 text-[#E30B5C]" />
                      View Source Code
                    </a>
                  )}
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="cyber-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
                    >
                      <ExternalLink className="h-4 w-4 text-[#E30B5C]" />
                      Open Live Demo
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
