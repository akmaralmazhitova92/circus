import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { GALLERY_ITEMS, type Language, UI_TEXT } from '../data/circusData';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  lang: Language;
}

export function GallerySection({ lang }: GallerySectionProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_ITEMS.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex]);

  const handleControl = (dir: -1 | 1) => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    if (isDesktop) {
      setActiveIndex((prev) => {
        if (prev === null) return dir === 1 ? 0 : GALLERY_ITEMS.length - 1;
        return (prev + dir + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
      });
      return;
    }

    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.82), behavior: 'smooth' });
  };

  return (
    <section id="gallery" className="relative py-16 sm:py-24 scroll-mt-16 overflow-x-clip">
      <div className="spotlight-divider max-w-7xl mx-auto mb-16 sm:mb-20" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#FFCA28] mb-2">
              {UI_TEXT.gallery.eyebrow[lang]}
            </p>
            <h2 className="font-display font-bold text-[clamp(1.85rem,4.5vw,3.15rem)] leading-[1.06] text-[#F8F6F0] text-balance">
              {UI_TEXT.gallery.title[lang]}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleControl(-1)}
              aria-label="Previous gallery item"
              className="w-11 h-11 rounded-full border border-white/15 bg-[#141944] text-[#F8F6F0] hover:border-[#FFC107] hover:text-[#FFCA28] flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleControl(1)}
              aria-label="Next gallery item"
              className="w-11 h-11 rounded-full border border-white/15 bg-[#141944] text-[#F8F6F0] hover:border-[#FFC107] hover:text-[#FFCA28] flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          {/* Smooth touch swipe carousel on mobile, clean 2/3-column grid on desktop */}
          <div
            ref={scrollRef}
            className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0"
          >
            {GALLERY_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group relative snap-start shrink-0 w-[85%] sm:w-[60%] md:w-auto aspect-[4/3] rounded-2xl overflow-hidden bg-[#131740] border border-white/10 hover:border-[#FFC107]/50 text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
              >
                <SafeImage
                  src={item.image}
                  alt={item.alt[lang]}
                  fallbackTitle={item.title[lang]}
                  className="w-full h-full"
                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0B0F2F]/90 via-[#0B0F2F]/20 to-transparent"
                  aria-hidden="true"
                />

                {item.kind === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-14 h-14 rounded-full bg-[#FFC107]/90 text-[#0B0F2F] flex items-center justify-center shadow-[0_10px_30px_rgba(255,193,7,0.45)] group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 ml-0.5 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-xs text-[#FFCA28] font-medium mb-1">
                    <span>{item.subtitle[lang]}</span>
                    {item.kind === 'video' && item.duration && (
                      <>
                        <span aria-hidden="true" className="text-white/40">
                          ·
                        </span>
                        <span className="tabular-nums text-[#F8F6F0]/85">
                          {item.duration}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8F6F0] leading-tight">
                    {item.title[lang]}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </Reveal>
      </div>

      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#050718]/92 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title[lang]}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="animate-modal-in relative w-full max-w-4xl bg-[#11153A] border border-[#FFC107]/25 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label={UI_TEXT.gallery.closeLabel[lang]}
              className="absolute top-3 right-3 z-20 w-11 h-11 rounded-full bg-[#0B0F2F]/82 text-[#F8F6F0] hover:text-[#FFCA28] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-[16/10] w-full bg-[#0B0F2F]">
              <SafeImage
                src={activeItem.image}
                alt={activeItem.alt[lang]}
                fallbackTitle={activeItem.title[lang]}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)
                }
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B0F2F]/78 text-[#F8F6F0] hover:text-[#FFCA28] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % GALLERY_ITEMS.length)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B0F2F]/78 text-[#F8F6F0] hover:text-[#FFCA28] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F6F0]">
                  {activeItem.title[lang]}
                </h3>
                <p className="text-xs sm:text-sm text-[#E5E2DC]/70 mt-1">
                  {activeItem.kind === 'video'
                    ? UI_TEXT.gallery.demoVideoNote[lang]
                    : activeItem.subtitle[lang]}
                </p>
              </div>
              <span className="text-xs font-semibold tabular-nums text-[#FFCA28] shrink-0">
                {activeIndex + 1} / {GALLERY_ITEMS.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
