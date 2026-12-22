import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, type Language, UI_TEXT } from '../data/circusData';
import { Reveal } from './Reveal';

interface FaqSectionProps {
  lang: Language;
}

export function FaqSection({ lang }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section id="faq" className="relative py-16 sm:py-24 scroll-mt-16 overflow-x-clip">
      <div className="spotlight-divider max-w-7xl mx-auto mb-16 sm:mb-20" aria-hidden="true" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-10 sm:mb-12">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#FFCA28] mb-2">
            {UI_TEXT.faq.eyebrow[lang]}
          </p>
          <h2 className="font-display font-bold text-[clamp(1.85rem,4.5vw,3rem)] leading-[1.06] text-[#F8F6F0] text-balance">
            {UI_TEXT.faq.title[lang]}
          </h2>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="divide-y divide-white/12 border-y border-white/12">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] rounded-lg"
                  >
                    <span
                      className={`text-base sm:text-lg font-semibold leading-snug transition-colors ${
                        isOpen ? 'text-[#FFCA28]' : 'text-[#F8F6F0] group-hover:text-[#FFCA28]'
                      }`}
                    >
                      {item.question[lang]}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-[#FFCA28] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm sm:text-base text-[#E5E2DC]/80 leading-relaxed">
                      {item.answer[lang]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
