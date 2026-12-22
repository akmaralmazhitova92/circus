import { useEffect, useState } from 'react';
import { CalendarDays, ChevronDown, Ticket } from 'lucide-react';
import { HERO_IMAGE, type Language, type TourCity, UI_TEXT } from '../data/circusData';
import { CitySelector } from './CitySelector';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  lang: Language;
  selectedCity: TourCity;
  onSelectCity: (cityId: string) => void;
  onOpenBooking: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

function getTimeLeft(isoDate: string): TimeLeft {
  const target = new Date(isoDate).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isLive: false,
  };
}

export function HeroSection({
  lang,
  selectedCity,
  onSelectCity,
  onOpenBooking,
}: HeroSectionProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    getTimeLeft(selectedCity.premiereDateISO)
  );

  useEffect(() => {
    setTimeLeft(getTimeLeft(selectedCity.premiereDateISO));
    const timer = window.setInterval(
      () => setTimeLeft(getTimeLeft(selectedCity.premiereDateISO)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [selectedCity.premiereDateISO]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id="top"
      className="relative min-h-[100svh] w-full flex flex-col justify-center overflow-x-clip overflow-y-hidden pt-20 pb-8 sm:py-24"
    >
      <div className="absolute inset-0 z-0">
        <SafeImage
          src={HERO_IMAGE}
          alt={UI_TEXT.brand[lang]}
          loading="eager"
          fetchPriority="high"
          className="w-full h-full"
          imgClassName="scale-[1.03] object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B0F2F] via-[#0B0F2F]/76 to-[#170c3b]/72"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_78%_58%_at_50%_46%,rgba(11,15,47,0.72),rgba(88,28,135,0.28)_55%,transparent_80%)]"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Prominent City Selector badge */}
        <div className="mb-2.5 sm:mb-5 flex flex-wrap items-center justify-center gap-2">
          <CitySelector
            lang={lang}
            selectedCity={selectedCity}
            onSelectCity={onSelectCity}
            variant="hero"
          />
          {!selectedCity.salesOpen && (
            <span className="text-xs font-bold text-[#FDE68A] bg-[#F59E0B]/20 border border-[#F59E0B]/45 px-3 py-1.5 rounded-full">
              {UI_TEXT.city.comingSoonBadge[lang]}
            </span>
          )}
        </div>

        <p className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-semibold tracking-wider text-[#FFCA28] mb-1.5 sm:mb-3 max-w-full">
          <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{selectedCity.heroHeadline[lang]}</span>
          <span aria-hidden="true" className="text-white/40 hidden sm:inline">
            ·
          </span>
          <span className="text-[#F8F6F0]/90">{selectedCity.dateRangeLabel[lang]}</span>
        </p>

        <h1 className="font-display font-bold tracking-tight leading-[0.98] text-[clamp(2.4rem,9vw,5.75rem)] text-balance max-w-4xl drop-shadow-[0_6px_24px_rgba(11,15,47,0.85)]">
          <span className="gold-text-gradient drop-shadow-[0_10px_28px_rgba(255,193,7,0.25)]">
            {UI_TEXT.brand[lang]}
          </span>
        </h1>

        <p className="font-display text-[clamp(1.15rem,3.4vw,2.35rem)] font-medium tracking-wide text-[#F8F6F0] mt-1.5 sm:mt-3 text-balance drop-shadow-[0_2px_12px_rgba(11,15,47,0.85)]">
          {UI_TEXT.hero.subtitle[lang]}
        </p>

        <p className="text-xs sm:text-base text-[#E5E2DC]/90 max-w-xl leading-snug sm:leading-relaxed mt-2.5 sm:mt-4 line-clamp-2 sm:line-clamp-none">
          {UI_TEXT.hero.description[lang]}
        </p>

        <div className="mt-5 sm:mt-7 w-full max-w-md">
          {timeLeft.isLive ? (
            <p className="text-sm font-semibold text-[#FFCA28] py-2.5">
              {UI_TEXT.hero.liveNow[lang]} · {selectedCity.name[lang]}
            </p>
          ) : (
            <div>
              <p className="text-[11px] sm:text-xs font-medium text-[#E5E2DC]/75 mb-2">
                {UI_TEXT.hero.countdownLabel[lang]} ({selectedCity.name[lang]})
              </p>
              <div className="grid grid-cols-4 gap-1.5 sm:gap-3 bg-[#0B0F2F]/70 backdrop-blur-md border border-[#FFC107]/25 rounded-2xl p-2.5 sm:p-4">
                {[
                  { value: pad(timeLeft.days), label: UI_TEXT.hero.units.days[lang] },
                  { value: pad(timeLeft.hours), label: UI_TEXT.hero.units.hours[lang] },
                  { value: pad(timeLeft.minutes), label: UI_TEXT.hero.units.minutes[lang] },
                  { value: pad(timeLeft.seconds), label: UI_TEXT.hero.units.seconds[lang] },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col items-center min-w-0">
                    <span className="font-display tabular-nums text-xl sm:text-3xl font-bold text-[#FFCA28] leading-none">
                      {item.value}
                    </span>
                    <span className="text-[10px] sm:text-xs text-[#E5E2DC]/75 mt-1 font-medium truncate">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenBooking}
            className="gold-cta w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 sm:py-4 rounded-xl text-base sm:text-lg font-bold min-h-[50px] sm:min-h-[54px] whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Ticket className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              {selectedCity.salesOpen
                ? UI_TEXT.hero.cta[lang]
                : UI_TEXT.schedule.previewArenaBtn[lang]}
            </span>
          </button>

          <a
            href="#schedule"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl text-sm sm:text-base font-semibold text-[#F8F6F0] bg-white/8 hover:bg-white/14 border border-white/20 transition-colors min-h-[46px] sm:min-h-[54px] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
          >
            {UI_TEXT.hero.secondaryCta[lang]}
          </a>
        </div>

        <a
          href="#program"
          aria-label={UI_TEXT.nav.program[lang]}
          className="hidden lg:inline-flex mt-8 text-[#F8F6F0]/60 hover:text-[#FFCA28] transition-colors p-2"
        >
          <ChevronDown className="w-6 h-6" />
        </a>
      </div>
    </section>
  );
}
