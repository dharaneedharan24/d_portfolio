import { motion } from 'framer-motion';
import { BookOpen, Cpu, GraduationCap, MapPin, Terminal } from 'lucide-react';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { ProfilePortrait } from '../common/ProfilePortrait.jsx';
import { MagneticCard } from '../effects/MagneticCard.jsx';
import { apiUrl } from '../../api/client.js';

export function AboutSection({ profile }) {
  const college = profile?.college || {};
  const education = profile?.education || [];
  const interests = profile?.technicalInterests || [];
  const hasCollege = Boolean(
    college.name || college.department || college.location || college.period || college.status
  );

  return (
    <section id="about" className="relative z-10 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Identity // Profile"
          title="About"
          highlight="Me"
          subtitle="Full-Stack Developer and B.E. Computer Science Engineering student."
        />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Original Uploaded Photo (About Crop) */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="mx-auto w-full max-w-[340px] lg:col-span-4"
          >
            <MagneticCard maxShift={4} maxTilt={5}>
              <ProfilePortrait
                src={profile?.photoUrl ? apiUrl(profile.photoUrl) : '/images/profile.jpg'}
                alt={profile?.fullName || 'Dharaneedharan B'}
                variant="about"
              />
            </MagneticCard>
          </motion.div>

          {/* Biography, College, Education & Technical Interests */}
          <div className="space-y-6 lg:col-span-8">
            {/* Short Biography Card */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="cyber-card rounded-2xl p-6 sm:p-8"
            >
              <div className="mb-4 flex items-center gap-2.5 text-[#E30B5C]">
                <Terminal className="h-5 w-5" />
                <h3 className="font-display text-lg font-semibold tracking-wide text-[#F7E7CE]">
                  Developer Biography
                </h3>
              </div>
              {profile?.bio ? (
                <p className="text-sm leading-7 text-[#F7E7CE]/80 sm:text-base">{profile.bio}</p>
              ) : (
                <p className="text-sm leading-7 text-[#F7E7CE]/65 sm:text-base">
                  {profile?.fullName || 'DHARANEEDHARAN B'} — {profile?.degree || 'B.E. Computer Science Engineering'} | Full-Stack Developer. Detailed biography will be added soon.
                </p>
              )}
            </motion.div>

            {/* College & Education Details */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: 0.08 }}
                className="cyber-card rounded-2xl p-6"
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#F7E7CE]">
                    <GraduationCap className="h-5 w-5 text-[#E30B5C]" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#F7E7CE]">
                      College &amp; Degree
                    </h3>
                    {college.status && (
                      <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F7E7CE]/70">
                        {college.status}
                      </p>
                    )}
                  </div>
                </div>

                {hasCollege ? (
                  <>
                    <p className="font-medium text-[#F7E7CE]">
                      {college.name || profile?.degree || 'B.E. Computer Science Engineering'}
                    </p>
                    {college.department && (
                      <p className="mt-1 text-sm text-[#F7E7CE]/70">{college.department}</p>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#F7E7CE]/75">
                      {college.period && (
                        <span className="font-mono-tech rounded-md border border-[#F7E7CE]/25 bg-[#002816] px-2.5 py-1 text-[#E30B5C]">
                          {college.period}
                        </span>
                      )}
                      {college.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#E30B5C]" />
                          {college.location}
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-[#F7E7CE]/65">
                    {profile?.degree || 'B.E. Computer Science Engineering'} — College details will be added soon.
                  </p>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: 0.14 }}
                className="cyber-card rounded-2xl p-6"
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#F7E7CE]">
                    <BookOpen className="h-5 w-5 text-[#E30B5C]" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-[#F7E7CE]">
                    Education Timeline
                  </h3>
                </div>

                {education.length > 0 ? (
                  <div className="space-y-4">
                    {education.map((item) => (
                      <div
                        key={item._id || `${item.degree}-${item.period}`}
                        className="border-l-2 border-[#F7E7CE]/35 pl-3.5"
                      >
                        <p className="text-sm font-semibold text-[#F7E7CE]">{item.degree}</p>
                        <p className="text-xs text-[#F7E7CE]/70">
                          {item.institution} • <span className="text-[#E30B5C]">{item.period}</span>
                        </p>
                        {item.highlights?.[0] && (
                          <p className="mt-1 text-xs leading-relaxed text-[#F7E7CE]/65">
                            {item.highlights[0]}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#F7E7CE]/65">Education details will be added soon.</p>
                )}
              </motion.div>
            </div>

            {/* Technical Interests */}
            {interests.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: 0.2 }}
                className="cyber-card rounded-2xl p-6"
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <Cpu className="h-5 w-5 text-[#E30B5C]" />
                  <h3 className="font-display text-base font-semibold text-[#F7E7CE]">
                    Technical Interests
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-xl border border-[#F7E7CE]/25 bg-[#002b18] px-3.5 py-2 text-xs font-medium text-[#F7E7CE] transition hover:border-[#E30B5C]/70 hover:text-[#E30B5C] sm:text-sm"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
