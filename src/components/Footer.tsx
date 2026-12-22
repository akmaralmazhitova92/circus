import { Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { type Language, type TourCity, UI_TEXT, VENUE_INFO } from '../data/circusData';

interface FooterProps {
  lang: Language;
  selectedCity: TourCity;
  onOpenBooking: () => void;
}

export function Footer({ lang, selectedCity, onOpenBooking }: FooterProps) {
  const whatsappUrl = `https://wa.me/${VENUE_INFO.whatsappNumber}?text=${encodeURIComponent(
    lang === 'ky'
      ? `Саламатсызбы! «${UI_TEXT.brand.ky}» цирк шоусу (${selectedCity.name.ky}) боюнча суроом бар эле.`
      : `Здравствуйте! Хочу уточнить информацию о цирковом шоу «${UI_TEXT.brand.ru}» (${selectedCity.name.ru}).`
  )}`;

  return (
    <footer className="relative bg-[#070A21] border-t border-white/10 pt-14 pb-10 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-wide text-[#F8F6F0]"
            >
              <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8 shrink-0" aria-hidden="true">
                <circle cx="16" cy="16" r="14.5" stroke="#FFC107" strokeWidth="1.5" strokeOpacity="0.7" />
                <path
                  d="M16 5.5L18.9 12.2L26 13L20.7 17.7L22.2 24.8L16 21.1L9.8 24.8L11.3 17.7L6 13L13.1 12.2L16 5.5Z"
                  fill="#FFCA28"
                />
              </svg>
              <span className="gold-text-gradient">{UI_TEXT.brand[lang]}</span>
            </a>

            <p className="text-sm text-[#E5E2DC]/75 mt-3 max-w-sm leading-relaxed">
              {UI_TEXT.hero.subtitle[lang]} · {selectedCity.name[lang]}
            </p>

            <p className="flex items-start gap-2 text-sm text-[#E5E2DC]/65 mt-4 max-w-sm">
              <MapPin className="w-4 h-4 text-[#FFCA28] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{selectedCity.address[lang]}</span>
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-lg font-bold text-[#F8F6F0] mb-3 tracking-wide">
              {UI_TEXT.footer.navTitle[lang]}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E5E2DC]/75">
              <li>
                <a href="#program" className="hover:text-[#FFCA28] transition-colors">
                  {UI_TEXT.nav.program[lang]}
                </a>
              </li>
              <li>
                <a href="#schedule" className="hover:text-[#FFCA28] transition-colors">
                  {UI_TEXT.nav.schedule[lang]}
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#FFCA28] transition-colors">
                  {UI_TEXT.nav.gallery[lang]}
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#FFCA28] transition-colors">
                  {UI_TEXT.nav.faq[lang]}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="text-[#FFCA28] font-semibold hover:underline cursor-pointer"
                >
                  {UI_TEXT.headerCta[lang]}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-lg font-bold text-[#F8F6F0] mb-3 tracking-wide">
              {UI_TEXT.footer.contactsTitle[lang]}
            </h3>
            <div className="space-y-2.5 text-sm text-[#E5E2DC]/85 tabular-nums">
              <a
                href={`tel:${VENUE_INFO.phonePrimary.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 hover:text-[#FFCA28] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FFCA28] shrink-0" aria-hidden="true" />
                <span>{VENUE_INFO.phonePrimary}</span>
              </a>
              <a
                href={`tel:${VENUE_INFO.phoneSecondary.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 hover:text-[#FFCA28] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FFCA28] shrink-0" aria-hidden="true" />
                <span>{VENUE_INFO.phoneSecondary}</span>
              </a>
            </div>

            <div className="flex items-center gap-3 mt-5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366]/15 border border-[#25D366]/35 text-[#6EE7B7] hover:bg-[#25D366]/25 text-sm font-semibold transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`https://instagram.com/${VENUE_INFO.instagramHandle.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A78BFA]/12 border border-[#A78BFA]/30 text-[#DDD6FE] hover:bg-[#A78BFA]/22 text-sm font-semibold transition-colors min-h-[44px]"
              >
                <Instagram className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#E5E2DC]/55">
          <p>{UI_TEXT.footer.copyright[lang]}</p>
          <p className="max-w-lg sm:text-right leading-relaxed">{UI_TEXT.footer.demoNote[lang]}</p>
        </div>
      </div>
    </footer>
  );
}
