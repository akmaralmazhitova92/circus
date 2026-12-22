import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { type Language, TOUR_CITIES, type TourCity, UI_TEXT } from '../data/circusData';

interface CitySelectorProps {
  lang: Language;
  selectedCity: TourCity;
  onSelectCity: (cityId: string) => void;
  variant?: 'header' | 'hero' | 'schedule';
  align?: 'left' | 'right';
}

export function CitySelector({
  lang,
  selectedCity,
  onSelectCity,
  variant = 'header',
  align = 'right',
}: CitySelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleChoose = (cityId: string) => {
    onSelectCity(cityId);
    setOpen(false);
  };

  const buttonClasses =
    variant === 'header'
      ? 'inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-lg bg-[#191446]/90 hover:bg-[#231b5e] border border-white/15 hover:border-[#FFC107]/45 text-[11px] sm:text-xs font-semibold text-[#F8F6F0] transition-colors min-h-[44px] max-w-[96px] min-[400px]:max-w-[120px] lg:max-w-[168px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]'
      : variant === 'hero'
        ? 'inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0B0F2F]/78 hover:bg-[#191446]/92 backdrop-blur-md border border-[#FFC107]/45 hover:border-[#FFC107]/75 text-xs sm:text-sm font-semibold text-[#FFCA28] transition-colors min-h-[44px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]'
        : 'inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#161945] hover:bg-[#20195a] border border-white/15 hover:border-[#FFC107]/50 text-xs sm:text-sm font-semibold text-[#F8F6F0] transition-colors min-h-[44px] max-w-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]';

  const menuPositionClass =
    variant === 'header'
      ? 'fixed sm:absolute top-[68px] sm:top-full inset-x-3 sm:inset-x-auto sm:right-0 sm:mt-2 sm:w-[292px]'
      : variant === 'hero'
        ? 'fixed sm:absolute top-auto sm:top-full left-1/2 -translate-x-1/2 mt-2 w-[min(292px,calc(100vw-24px))]'
        : align === 'left'
          ? 'absolute left-0 mt-2 w-[min(292px,calc(100vw-32px))]'
          : 'absolute right-0 mt-2 w-[min(292px,calc(100vw-32px))]';

  return (
    <div ref={containerRef} className="relative inline-block min-w-0 shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={UI_TEXT.city.selectLabel[lang]}
        className={buttonClasses}
      >
        <MapPin
          className={`shrink-0 text-[#FFCA28] ${
            variant === 'header' ? 'w-3.5 h-3.5' : 'w-4 h-4'
          }`}
          aria-hidden="true"
        />
        <span className="truncate whitespace-nowrap">
          {selectedCity.name[lang]}
        </span>
        <ChevronDown
          className={`shrink-0 transition-transform duration-150 text-[#E5E2DC]/75 ${
            variant === 'header' ? 'w-3 h-3 sm:w-3.5 sm:h-3.5' : 'w-4 h-4'
          } ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={UI_TEXT.city.selectLabel[lang]}
          className={`z-50 rounded-2xl bg-[#11153A]/98 backdrop-blur-xl border border-[#FFC107]/35 shadow-[0_20px_56px_rgba(0,0,0,0.75)] p-1.5 animate-modal-in ${menuPositionClass}`}
        >
          <div className="px-3 py-2 text-[11px] font-bold tracking-wide text-[#FFCA28]/90 border-b border-white/10 mb-1">
            {UI_TEXT.city.tourLabel[lang]}
          </div>

          <div className="max-h-[300px] overflow-y-auto space-y-0.5 pr-0.5">
            {TOUR_CITIES.map((city) => {
              const isSelected = city.id === selectedCity.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleChoose(city.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition-colors min-h-[46px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] ${
                    isSelected
                      ? 'bg-[#FFC107]/16 text-[#F8F6F0]'
                      : 'text-[#E5E2DC]/85 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-bold truncate">{city.name[lang]}</span>
                      {!city.salesOpen && (
                        <span className="text-[10px] font-bold text-[#FDE68A]/90 bg-[#F59E0B]/18 px-1.5 py-0.5 rounded shrink-0">
                          {UI_TEXT.city.comingSoonBadge[lang]}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#E5E2DC]/60 truncate mt-0.5">
                      {city.dateRangeLabel[lang]}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#FFCA28] shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
