import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Send, ShieldCheck } from 'lucide-react';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { MagneticCard } from '../effects/MagneticCard.jsx';
import { apiRequest } from '../../api/client.js';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactSection({ profile }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const social = profile?.socialLinks || {};

  const validateClient = () => {
    const errors = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Please enter at least 2 characters for your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 2) {
      errors.subject = 'Please provide a brief subject.';
    }
    if (form.message.trim().length < 10) {
      errors.message = 'Message should be at least 10 characters long.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: 'idle', text: '' });

    if (!validateClient()) return;

    try {
      setSubmitting(true);
      const res = await apiRequest('/api/contact', {
        method: 'POST',
        body: form,
      });
      setStatus({
        type: 'success',
        text: res.message || 'Your message has been securely stored in MongoDB!',
      });
      setForm(INITIAL_FORM);
    } catch (error) {
      if (error.errors) {
        setFieldErrors(error.errors);
      }
      setStatus({
        type: 'error',
        text: error.message || 'Failed to send message. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative z-10 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Transmission // Contact"
          title="Get In"
          highlight="Touch"
          subtitle="Have a full-stack project, collaboration, or engineering opportunity? Send a message directly to my inbox."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Info Panel */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="space-y-6 lg:col-span-5"
          >
            <div className="cyber-card rounded-2xl p-6 sm:p-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#F7E7CE]/30 bg-[#00331c] px-3 py-1 font-mono-tech text-xs text-[#F7E7CE]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#E30B5C]" />
                MongoDB Persisted Channel
              </div>

              <h3 className="font-display text-2xl font-bold text-[#F7E7CE]">
                Let&apos;s build something impactful together.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#F7E7CE]/75">
                Available for full-stack web development projects, software engineering internships,
                and collaborative builds.
              </p>

              {(social.email || social.location) && (
                <div className="mt-6 space-y-4">
                  {social.email && (
                    <div className="flex items-center gap-3.5 rounded-xl border border-[#F7E7CE]/20 bg-[#002816] p-3.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#E30B5C]">
                        <Mail className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F7E7CE]/65">
                          Email
                        </p>
                        <p className="truncate text-sm font-medium text-[#F7E7CE]">
                          {social.email}
                        </p>
                      </div>
                    </div>
                  )}

                  {social.location && (
                    <div className="flex items-center gap-3.5 rounded-xl border border-[#F7E7CE]/20 bg-[#002816] p-3.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F7E7CE]/30 bg-[#00361e] text-[#E30B5C]">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F7E7CE]/65">
                          Location
                        </p>
                        <p className="text-sm font-medium text-[#F7E7CE]">
                          {social.location}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(social.github || social.linkedin) && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {social.github && (
                    <a
                      href={social.github}
                      target="_blank"
                      rel="noreferrer"
                      className="cyber-btn-outline inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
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
                      className="cyber-btn-outline inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                    >
                      <Linkedin className="h-4 w-4 text-[#E30B5C]" />
                      LinkedIn
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Form Panel */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <form onSubmit={handleSubmit} noValidate className="cyber-card rounded-2xl p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="font-mono-tech mb-2 block text-xs uppercase tracking-wider text-[#F7E7CE]"
                  >
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-4 py-3 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 transition focus:border-[#E30B5C] focus:outline-none focus:ring-2 focus:ring-[#E30B5C]/25"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1.5 text-xs text-[#E30B5C]">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="font-mono-tech mb-2 block text-xs uppercase tracking-wider text-[#F7E7CE]"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-4 py-3 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 transition focus:border-[#E30B5C] focus:outline-none focus:ring-2 focus:ring-[#E30B5C]/25"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs text-[#E30B5C]">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="font-mono-tech mb-2 block text-xs uppercase tracking-wider text-[#F7E7CE]"
                >
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Project inquiry / Collaboration / Opportunity"
                  className="w-full rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-4 py-3 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 transition focus:border-[#E30B5C] focus:outline-none focus:ring-2 focus:ring-[#E30B5C]/25"
                />
                {fieldErrors.subject && (
                  <p className="mt-1.5 text-xs text-[#E30B5C]">{fieldErrors.subject}</p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="font-mono-tech mb-2 block text-xs uppercase tracking-wider text-[#F7E7CE]"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  className="w-full resize-none rounded-xl border border-[#F7E7CE]/30 bg-[#002816] px-4 py-3 text-sm text-[#F7E7CE] placeholder-[#F7E7CE]/35 transition focus:border-[#E30B5C] focus:outline-none focus:ring-2 focus:ring-[#E30B5C]/25"
                />
                {fieldErrors.message && (
                  <p className="mt-1.5 text-xs text-[#E30B5C]">{fieldErrors.message}</p>
                )}
              </div>

              {status.type !== 'idle' && (
                <div
                  role="status"
                  className={`mt-5 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                    status.type === 'success'
                      ? 'border-[#F7E7CE]/45 bg-[#00361e] text-[#F7E7CE]'
                      : 'border-[#E30B5C]/55 bg-[#E30B5C]/15 text-[#F7E7CE]'
                  }`}
                >
                  {status.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E30B5C]" />}
                  <span>{status.text}</span>
                </div>
              )}

              <div className="mt-6">
                <MagneticCard maxShift={3} maxTilt={3} className="inline-block w-full sm:w-auto">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="cyber-btn-primary inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-sm font-bold tracking-wide disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    <Send className="h-4 w-4 text-[#E30B5C]" />
                    {submitting ? 'Transmitting...' : 'Send Message'}
                  </button>
                </MagneticCard>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
