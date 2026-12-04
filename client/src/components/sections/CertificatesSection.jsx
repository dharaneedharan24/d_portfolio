import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Calendar, Download, ExternalLink, FileText, Maximize2, X } from 'lucide-react';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { MagneticCard } from '../effects/MagneticCard.jsx';
import { apiUrl } from '../../api/client.js';

const isPdfCertificate = (cert) =>
  cert?.fileType === 'pdf' || String(cert?.fileUrl || '').toLowerCase().endsWith('.pdf');

export function CertificatesSection({ certificates = [] }) {
  const [activeCert, setActiveCert] = useState(null);

  return (
    <section id="certificates" className="relative z-10 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Credentials // Verified"
          title="Interactive"
          highlight="Certificates"
          subtitle="Click any credential thumbnail to inspect full details, enlarge the view, or download the certificate."
        />

        {certificates.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="cyber-card mx-auto max-w-xl rounded-2xl p-10 text-center"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#E30B5C]">
              <Award className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#F7E7CE]">
              Certificates Will Be Added Soon
            </h3>
            <p className="mt-2 text-sm text-[#F7E7CE]/70">
              Verified technical certifications and credentials will be displayed here once published.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {certificates.map((cert, index) => {
              const thumbSrc = apiUrl(cert.thumbnailUrl);
              const fileSrc = apiUrl(cert.fileUrl || cert.thumbnailUrl);
              const isPdf = isPdfCertificate(cert);

              return (
                <motion.div
                  key={cert._id || cert.credentialId || cert.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.48, delay: index * 0.07 }}
                >
                  <MagneticCard className="h-full" maxShift={4} maxTilt={6}>
                    <div className="cyber-card group flex h-full flex-col overflow-hidden rounded-2xl">
                      {/* Thumbnail */}
                      <button
                        type="button"
                        onClick={() => setActiveCert(cert)}
                        className="relative aspect-[16/11] w-full overflow-hidden border-b border-[#F7E7CE]/20 bg-[#002816] text-left focus:outline-none"
                      >
                        {isPdf ? (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(247,231,206,0.12),rgba(0,40,22,0.98))] p-4 text-center">
                            <FileText className="mb-2 h-11 w-11 text-[#F7E7CE]" />
                            <span className="font-mono-tech rounded-md border border-[#E30B5C]/45 bg-[#00331c] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[#F7E7CE]">
                              PDF Certificate
                            </span>
                          </div>
                        ) : (
                          <img
                            src={thumbSrc}
                            alt={cert.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-[#002414]/60 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                          <span className="inline-flex items-center gap-2 rounded-full border border-[#E30B5C]/65 bg-[#002816]/90 px-4 py-1.5 font-mono-tech text-xs text-[#F7E7CE]">
                            <Maximize2 className="h-3.5 w-3.5 text-[#E30B5C]" />
                            Enlarge
                          </span>
                        </div>
                      </button>

                      {/* Metadata */}
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#E30B5C]">
                              <Award className="h-3.5 w-3.5" />
                              {cert.category || 'Verified'}
                            </span>
                          </div>

                          <h3 className="font-display text-base font-bold leading-snug text-[#F7E7CE] transition-colors group-hover:text-[#E30B5C]">
                            {cert.title}
                          </h3>

                          <p className="mt-2 text-xs font-medium text-[#F7E7CE]/75">
                            {cert.issuer}
                          </p>

                          <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#F7E7CE]/65">
                            <Calendar className="h-3.5 w-3.5 text-[#E30B5C]" />
                            {cert.issueDate}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center gap-2 border-t border-[#F7E7CE]/15 pt-4">
                          <button
                            type="button"
                            onClick={() => setActiveCert(cert)}
                            className="cyber-btn-outline inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-[#E30B5C]" />
                            View
                          </button>
                          <a
                            href={fileSrc}
                            download
                            target="_blank"
                            rel="noreferrer"
                            className="cyber-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
                            aria-label={`Download ${cert.title}`}
                          >
                            <Download className="h-3.5 w-3.5 text-[#E30B5C]" />
                            Download
                          </a>
                        </div>
                      </div>
                    </div>
                  </MagneticCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Enlarged Certificate Modal */}
      <AnimatePresence>
        {activeCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#001a0e]/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="cyber-card relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl p-5 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close certificate preview"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#F7E7CE] transition hover:border-[#E30B5C] hover:text-[#E30B5C]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-10">
                <p className="font-mono-tech text-xs uppercase tracking-widest text-[#E30B5C]">
                  {activeCert.issuer} • {activeCert.issueDate}
                </p>
                <h3 className="font-display mt-1 text-xl font-bold text-[#F7E7CE] sm:text-2xl">
                  {activeCert.title}
                </h3>
                {activeCert.credentialId && (
                  <p className="font-mono-tech mt-1 text-xs text-[#F7E7CE]/70">
                    Credential ID: {activeCert.credentialId}
                  </p>
                )}
              </div>

              <div className="mt-5 overflow-hidden rounded-xl border border-[#F7E7CE]/30 bg-[#002414]">
                {isPdfCertificate(activeCert) ? (
                  <iframe
                    src={apiUrl(activeCert.fileUrl)}
                    title={activeCert.title}
                    className="h-[460px] w-full"
                  />
                ) : (
                  <img
                    src={apiUrl(activeCert.fileUrl || activeCert.thumbnailUrl)}
                    alt={activeCert.title}
                    className="h-auto w-full object-contain"
                  />
                )}
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <a
                  href={apiUrl(activeCert.fileUrl || activeCert.thumbnailUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="cyber-btn-outline inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                >
                  <ExternalLink className="h-4 w-4 text-[#E30B5C]" />
                  Open Full File
                </a>
                <a
                  href={apiUrl(activeCert.fileUrl || activeCert.thumbnailUrl)}
                  download
                  className="cyber-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
                >
                  <Download className="h-4 w-4 text-[#E30B5C]" />
                  Download Certificate
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
