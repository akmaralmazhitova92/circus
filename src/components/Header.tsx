import { useEffect, useState } from 'react';
import { Ticket } from 'lucide-react';
import { type Language, type TourCity, UI_TEXT } from '../data/circusData';
import { CitySelector } from './CitySelector';

interface HeaderProps {
  lang: Language;
  selectedCity: TourCity;
  onSelectCity: (cityId: string) => void;
  onChangeLang: (lang: Language) => void;
  onOpenBooking: () => void;
}

export function Header({
  lang,
  selectedCity,
  onSelectCity,
  onChangeLang,
  onOpenBooking,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#0B0F2F]/95 backdrop-blur-md border-b border-[#FFC107]/20 shadow-[0_8px_32px_rgba(4,6,22,0.55)]'
          : 'bg-gradient-to-b from-[#0B0F2F]/90 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 lg:gap-6">
        {/* Brand */}
        <a
          href="#top"
          className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] rounded-md"
          aria-label={UI_TEXT.brand[lang]}
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="w-7 h-7 sm:w-8 sm:h-8 shrink-0"
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="14.5" stroke="#FFC107" strokeWidth="1.5" strokeOpacity="0.7" />
            <path
              d="M16 5.5L18.9 12.2L26 13L20.7 17.7L22.2 24.8L16 21.1L9.8 24.8L11.3 17.7L6 13L13.1 12.2L16 5.5Z"
              fill="#FFCA28"
            />
          </svg>
          <span className="font-display text-[13px] min-[390px]:text-base sm:text-xl font-bold tracking-tight sm:tracking-wide text-[#F8F6F0] truncate">
            {UI_TEXT.brand[lang]}
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#E5E2DC]/82 shrink-0">
          <a
            href="#program"
            className="hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            {UI_TEXT.nav.program[lang]}
          </a>
          <a
            href="#schedule"
            className="hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            {UI_TEXT.nav.schedule[lang]}
          </a>
          <a
            href="#gallery"
            className="hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            {UI_TEXT.nav.gallery[lang]}
          </a>
          <a
            href="#faq"
            className="hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 py-1.5"
          >
            {UI_TEXT.nav.faq[lang]}
          </a>
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <CitySelector
            lang={lang}
            selectedCity={selectedCity}
            onSelectCity={onSelectCity}
            variant="header"
            align="right"
          />

          {/* Compact single-button KY/RU toggle on narrow phones (<sm) for guaranteed 44x44px hit target */}
          <button
            type="button"
            onClick={() => onChangeLang(lang === 'ky' ? 'ru' : 'ky')}
            aria-label={lang === 'ky' ? 'Switch language to Russian' : 'Тилди кыргызчага алмаштыруу'}
            className="sm:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 rounded-lg bg-[#191446]/90 hover:bg-[#231b5e] border border-white/15 hover:border-[#FFC107]/45 text-xs font-bold text-[#FFCA28] whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
          >
            {lang === 'ky' ? 'KY' : 'RU'}
          </button>

          {/* Segmented KY | RU switcher on tablet & desktop */}
          <div
            className="hidden sm:inline-flex items-center bg-[#191446]/90 border border-white/15 rounded-lg p-0.5 shrink-0"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => onChangeLang('ky')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap min-h-[44px] min-w-[44px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] ${
                lang === 'ky'
                  ? 'bg-[#FFC107] text-[#0B0F2F]'
                  : 'text-[#E5E2DC]/75 hover:text-white'
              }`}
              aria-pressed={lang === 'ky'}
            >
              KY
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('ru')}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap min-h-[44px] min-w-[44px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] ${
                lang === 'ru'
                  ? 'bg-[#FFC107] text-[#0B0F2F]'
                  : 'text-[#E5E2DC]/75 hover:text-white'
              }`}
              aria-pressed={lang === 'ru'}
            >
              RU
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenBooking}
            aria-label={UI_TEXT.headerCta[lang]}
            className="gold-cta-sm inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 min-h-[44px] min-w-[44px] sm:min-w-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{UI_TEXT.headerCta[lang]}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
