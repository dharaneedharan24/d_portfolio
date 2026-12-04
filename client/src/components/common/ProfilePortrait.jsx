import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

export function ProfilePortrait({
  src = '/images/profile.jpg',
  alt = 'Dharaneedharan B',
  variant = 'hero',
  className = '',
}) {
  const [failed, setFailed] = useState(false);

  const cropClasses =
    variant === 'hero'
      ? 'object-cover object-[50%_18%] scale-100'
      : 'object-cover object-[50%_14%] scale-[1.06]';

  return (
    <div className={`relative group ${className}`}>
      {/* Ambient Champagne & Raspberry Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-[28px] bg-gradient-to-tr from-[#F7E7CE]/20 via-[#003321]/30 to-[#E30B5C]/20 opacity-75 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* Glowing Luxury Frame */}
      <div className="relative overflow-hidden rounded-[24px] border border-[#F7E7CE]/40 bg-[#002e1a] p-2 shadow-[0_0_38px_rgba(227,11,92,0.14)]">
        {/* Corner Brackets */}
        <span className="pointer-events-none absolute left-3 top-3 z-20 h-4 w-4 border-l-2 border-t-2 border-[#F7E7CE]" />
        <span className="pointer-events-none absolute right-3 top-3 z-20 h-4 w-4 border-r-2 border-t-2 border-[#F7E7CE]" />
        <span className="pointer-events-none absolute bottom-3 left-3 z-20 h-4 w-4 border-b-2 border-l-2 border-[#E30B5C]" />
        <span className="pointer-events-none absolute bottom-3 right-3 z-20 h-4 w-4 border-b-2 border-r-2 border-[#E30B5C]" />

        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-[#002414]">
          {!failed ? (
            <img
              src={src}
              alt={alt}
              onError={() => setFailed(true)}
              className={`h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] ${cropClasses}`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(247,231,206,0.12),rgba(0,43,24,0.98))] p-6 text-center">
              <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-2xl border border-[#F7E7CE]/45 bg-[#003b21] shadow-[0_0_28px_rgba(227,11,92,0.18)]">
                <span className="font-display text-3xl font-bold tracking-wider text-[#F7E7CE]">
                  DB
                </span>
              </div>
              <p className="font-mono-tech text-xs uppercase tracking-widest text-[#F7E7CE]">
                DHARANEEDHARAN B
              </p>
              <p className="mt-2 max-w-[210px] text-xs leading-relaxed text-[#F7E7CE]/65">
                Place your photo at{' '}
                <code className="rounded bg-[#002b18] px-1.5 py-0.5 text-[#F7E7CE]">
                  public/images/profile.jpg
                </code>
              </p>
            </div>
          )}

          {/* Subtle Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002414]/85 via-transparent to-[#F7E7CE]/5"
          />

          {/* Bottom Status Strip */}
          <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between rounded-xl border border-[#F7E7CE]/25 bg-[#002816]/85 px-3 py-2 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#E30B5C] shadow-[0_0_8px_#E30B5C]" />
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F7E7CE]">
                {variant === 'hero' ? 'CSE // FULL-STACK' : 'VERIFIED PROFILE'}
              </span>
            </div>
            <ShieldCheck className="h-4 w-4 text-[#F7E7CE]" />
          </div>
        </div>
      </div>
    </div>
  );
}
