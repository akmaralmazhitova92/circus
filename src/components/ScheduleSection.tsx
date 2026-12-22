import { useState } from 'react';
import { CalendarDays, Clock, MapPin, Ticket } from 'lucide-react';
import {
  DEFAULT_CITY_ID,
  formatKgs,
  getMinTicketPrice,
  type Language,
  type TourCity,
  UI_TEXT,
  ZONE_CONFIG,
  ZONE_ORDER,
} from '../data/circusData';
import { CitySelector } from './CitySelector';
import { Reveal } from './Reveal';

interface ScheduleSectionProps {
  lang: Language;
  selectedCity: TourCity;
  onSelectCity: (cityId: string) => void;
  onSelectSession: (sessionId: string) => void;
  onOpenBooking: () => void;
}

type DayFilter = 'all' | 'sat' | 'sun';

export function ScheduleSection({
  lang,
  selectedCity,
  onSelectCity,
  onSelectSession,
  onOpenBooking,
}: ScheduleSectionProps) {
  const [filter, setFilter] = useState<DayFilter>('all');

  const filteredSessions = selectedCity.sessions.filter((s) =>
    filter === 'all' ? true : s.dayKey === filter
  );

  const minPriceLabel = `${UI_TEXT.schedule.fromPricePrefix[lang]}${getMinTicketPrice().toLocaleString(
    'ru-RU'
  )} ${UI_TEXT.schedule.fromPriceSuffix[lang]}`;

  return (
    <section id="schedule" className="relative py-16 sm:py-24 scroll-mt-16 overflow-x-clip">
      <div className="spotlight-divider max-w-7xl mx-auto mb-16 sm:mb-20" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#FFCA28]">
                {UI_TEXT.schedule.eyebrow[lang]}
              </p>
              {!selectedCity.salesOpen && (
                <span className="text-[11px] font-bold text-[#FDE68A] bg-[#F59E0B]/20 border border-[#F59E0B]/40 px-2 py-0.5 rounded">
                  {UI_TEXT.city.comingSoonBadge[lang]}
                </span>
              )}
            </div>

            <h2 className="font-display font-bold text-[clamp(1.85rem,4.5vw,3.15rem)] leading-[1.06] text-[#F8F6F0] text-balance">
              {UI_TEXT.schedule.titlePrefix[lang]}
              {selectedCity.name[lang]}
            </h2>

            <p className="flex items-start sm:items-center gap-2 text-sm text-[#E5E2DC]/75 mt-3 min-w-0">
              <MapPin className="w-4 h-4 text-[#FFCA28] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span className="min-w-0 break-words">{selectedCity.address[lang]}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
            <div className="self-start sm:self-auto">
              <CitySelector
                lang={lang}
                selectedCity={selectedCity}
                onSelectCity={(cityId) => {
                  onSelectCity(cityId);
                  setFilter('all');
                }}
                variant="schedule"
                align="left"
              />
            </div>

            {selectedCity.salesOpen && (
              <div
                className="grid grid-cols-3 sm:inline-flex items-center bg-[#161945] border border-white/12 rounded-xl p-1 gap-1 w-full sm:w-auto"
                role="tablist"
                aria-label={UI_TEXT.schedule.eyebrow[lang]}
              >
                {(
                  [
                    { id: 'all', label: UI_TEXT.schedule.filterAll[lang] },
                    { id: 'sat', label: UI_TEXT.schedule.filterSat[lang] },
                    { id: 'sun', label: UI_TEXT.schedule.filterSun[lang] },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`px-2 sm:px-3.5 py-2 text-[11px] sm:text-sm font-semibold rounded-lg transition-colors min-h-[44px] truncate cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] ${
                      filter === tab.id
                        ? 'bg-[#FFC107] text-[#0B0F2F]'
                        : 'text-[#E5E2DC]/75 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          {selectedCity.salesOpen ? (
            <div className="rounded-2xl border border-white/12 bg-[#11153A]/85 backdrop-blur-sm overflow-hidden divide-y divide-white/10">
              {filteredSessions.map((session) => (
                <div
                  key={session.id}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-7 sm:py-5 hover:bg-[#1B1750]/65 transition-colors"
                >
                  <div className="flex items-center gap-4 sm:gap-6 min-w-0 flex-1">
                    <div className="w-[74px] sm:w-[96px] shrink-0 text-left">
                      <div className="font-display text-2xl sm:text-3xl font-bold text-[#FFCA28] leading-none tabular-nums">
                        {session.dateLabel[lang]}
                      </div>
                      <div className="text-xs text-[#E5E2DC]/70 mt-1 font-medium truncate">
                        {session.dayShort[lang]}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1 border-l border-white/10 pl-4 sm:pl-6">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="inline-flex items-center gap-1.5 font-display text-xl sm:text-2xl font-bold text-[#F8F6F0] tabular-nums">
                          <Clock className="w-4 h-4 text-[#FFCA28] shrink-0" aria-hidden="true" />
                          {session.time}
                        </span>
                        <span className="text-sm text-[#E5E2DC]/80 font-medium truncate">
                          {session.hallNote[lang]}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#E5E2DC]/60 mt-1">
                        <span>{session.monthYear[lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {session.seatsLeft} {UI_TEXT.schedule.seatsLabel[lang]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#FFCA28]/90 font-semibold tabular-nums">
                          {minPriceLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectSession(session.id)}
                    className="gold-cta-sm w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold min-h-[46px] whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{UI_TEXT.schedule.selectBtn[lang]}</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#FFC107]/25 bg-[#11153A]/85 p-6 sm:p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#FFC107]/15 border border-[#FFC107]/35 text-[#FFCA28] flex items-center justify-center mx-auto">
                <CalendarDays className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F6F0]">
                {UI_TEXT.schedule.comingSoonTitle[lang]}
              </h3>
              <p className="text-sm sm:text-base text-[#E5E2DC]/75 max-w-lg mx-auto leading-relaxed">
                {selectedCity.comingSoonNote?.[lang]}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="gold-cta-sm w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold min-h-[46px] cursor-pointer"
                >
                  <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{UI_TEXT.schedule.previewArenaBtn[lang]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCity(DEFAULT_CITY_ID)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#F8F6F0] bg-white/8 hover:bg-white/15 border border-white/18 min-h-[46px] cursor-pointer transition-colors"
                >
                  {UI_TEXT.city.switchOpenCity[lang]}
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-4 text-xs sm:text-sm text-[#E5E2DC]/65 px-1">
            <span>{UI_TEXT.schedule.kidsNote[lang]}</span>
            <span className="tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
              {ZONE_ORDER.map((zoneId, idx) => {
                const z = ZONE_CONFIG[zoneId];
                return (
                  <span key={zoneId} className="inline-flex items-center gap-1.5">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-white/30">
                        ·
                      </span>
                    )}
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: z.color }}
                      aria-hidden="true"
                    />
                    <span>
                      {z.name[lang]} {formatKgs(z.price)}
                    </span>
                  </span>
                );
              })}
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
