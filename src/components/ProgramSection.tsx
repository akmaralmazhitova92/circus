import { ChevronRight, Ticket } from 'lucide-react';
import { type Language, SHOW_ACTS, UI_TEXT } from '../data/circusData';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface ProgramSectionProps {
  lang: Language;
  onOpenBooking: () => void;
}

export function ProgramSection({ lang, onOpenBooking }: ProgramSectionProps) {
  return (
    <section id="program" className="relative py-16 sm:py-24 scroll-mt-16 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#FFCA28] mb-2">
            {UI_TEXT.program.eyebrow[lang]}
          </p>
          <h2 className="font-display font-bold text-[clamp(1.85rem,4.5vw,3.25rem)] leading-[1.06] text-[#F8F6F0] text-balance">
            {UI_TEXT.program.title[lang]}
          </h2>
          <p className="text-sm sm:text-base text-[#E5E2DC]/75 mt-3 leading-relaxed">
            {UI_TEXT.program.subtitle[lang]}
          </p>
        </Reveal>

        {/* 1 col mobile, 2 cols tablet, 3 cols desktop (featured spans 2 cols) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {SHOW_ACTS.map((act, idx) => {
            const isFeatured = idx === 0;
            const spanClass = isFeatured
              ? 'sm:col-span-2 lg:col-span-2'
              : 'col-span-1';

            return (
              <Reveal
                key={act.id}
                delayMs={Math.min(idx * 55, 220)}
                className={`min-w-0 flex ${spanClass}`}
              >
                <article
                  onClick={onOpenBooking}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenBooking();
                    }
                  }}
                  className="group relative flex flex-col w-full min-w-0 rounded-2xl overflow-hidden bg-[#131740] border border-white/10 hover:border-[#FFC107]/45 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                >
                  <div
                    className={`relative overflow-hidden ${
                      idx === 0
                        ? 'aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-[310px]'
                        : idx === 1
                          ? 'aspect-[4/3] lg:aspect-auto lg:h-[310px]'
                          : 'aspect-[4/3] lg:h-[235px]'
                    }`}
                  >
                    <SafeImage
                      src={act.image}
                      alt={act.alt[lang]}
                      fallbackTitle={act.title[lang]}
                      className="w-full h-full"
                      imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#131740] via-[#131740]/20 to-transparent"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex flex-col flex-1 min-w-0 p-5 sm:p-6 pt-4">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#FFCA28]/90 mb-2">
                      <span className="tabular-nums font-bold">{act.index}</span>
                      <span aria-hidden="true" className="text-white/30">
                        ·
                      </span>
                      <span>{act.category[lang]}</span>
                      <span aria-hidden="true" className="text-white/30">
                        ·
                      </span>
                      <span className="text-[#E5E2DC]/65">{act.duration[lang]}</span>
                    </div>

                    <h3
                      className={`font-display font-bold tracking-wide text-[#F8F6F0] group-hover:text-[#FFCA28] transition-colors ${
                        isFeatured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                      }`}
                    >
                      {act.title[lang]}
                    </h3>

                    <p className="text-sm text-[#E5E2DC]/75 mt-2 leading-relaxed flex-1">
                      {act.description[lang]}
                    </p>

                    <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between text-xs font-semibold text-[#FFCA28] min-h-[44px]">
                      <span className="inline-flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
                        <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{UI_TEXT.program.cta[lang]}</span>
                      </span>
                      <ChevronRight
                        className="w-4 h-4 text-[#FFCA28]/75 group-hover:translate-x-1 transition-transform"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
