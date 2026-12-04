import { motion } from 'framer-motion';

export function SectionHeader({ eyebrow, title, highlight, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="mb-12 text-center md:mb-14"
    >
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#F7E7CE]/30 bg-[#002e1a]/85 px-3.5 py-1 font-mono-tech text-xs uppercase tracking-[0.2em] text-[#F7E7CE]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E30B5C] shadow-[0_0_8px_#E30B5C]" />
        {eyebrow}
      </div>

      <h2 className="font-display text-3xl font-bold tracking-tight text-[#F7E7CE] sm:text-4xl lg:text-5xl">
        {title}{' '}
        {highlight && (
          <span className="cyber-glow-text bg-gradient-to-r from-[#F7E7CE] via-[#f2d5ad] to-[#E30B5C] bg-clip-text text-transparent">
            {highlight}
          </span>
        )}
      </h2>

      {subtitle && (
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#F7E7CE]/75 sm:text-base">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
