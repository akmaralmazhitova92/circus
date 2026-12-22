import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookingModal } from './components/BookingModal';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProgramSection } from './components/ProgramSection';
import { ScheduleSection } from './components/ScheduleSection';
import {
  DEFAULT_CITY_ID,
  getCityById,
  type Language,
} from './data/circusData';

export type PersistedSeatState = 'held' | 'booked';

const CITY_STORAGE_KEY = 'altyn-azhydaar-selected-city';

function readStoredCityId(): string {
  try {
    const saved = window.localStorage.getItem(CITY_STORAGE_KEY);
    return getCityById(saved || DEFAULT_CITY_ID).id;
  } catch {
    return DEFAULT_CITY_ID;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>('ky');
  const [cityId, setCityId] = useState<string>(() => readStoredCityId());
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [seatOverrides, setSeatOverrides] = useState<Record<string, PersistedSeatState>>({});

  const selectedCity = useMemo(() => getCityById(cityId), [cityId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CITY_STORAGE_KEY, selectedCity.id);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [selectedCity.id]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'ky'
        ? `Алтын Ажыдаар — ${selectedCity.name.ky} | Персиялык илбирстердин шоусу`
        : `Золотой Дракон — ${selectedCity.name.ru} | Шоу персидских леопардов`;
  }, [lang, selectedCity]);

  const handleSelectCity = useCallback((nextCityId: string) => {
    const city = getCityById(nextCityId);
    setCityId(city.id);
    setSelectedSessionId(city.sessions[0]?.id ?? '');
  }, []);

  const openBooking = (sessionId?: string) => {
    if (sessionId) {
      setSelectedSessionId(sessionId);
    } else if (
      selectedCity.sessions.length > 0 &&
      !selectedCity.sessions.some((s) => s.id === selectedSessionId)
    ) {
      setSelectedSessionId(selectedCity.sessions[0].id);
    }
    setBookingOpen(true);
  };

  const handleMarkSeats = useCallback(
    (sessionKey: string, seatIds: string[], state: PersistedSeatState) => {
      setSeatOverrides((prev) => {
        const next = { ...prev };
        seatIds.forEach((seatId) => {
          next[`${sessionKey}:${seatId}`] = state;
        });
        return next;
      });
    },
    []
  );

  return (
    <div className="min-h-screen circus-canvas-bg text-[#F8F6F0] flex flex-col overflow-x-clip">
      <Header
        lang={lang}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
        onChangeLang={setLang}
        onOpenBooking={() => openBooking()}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          selectedCity={selectedCity}
          onSelectCity={handleSelectCity}
          onOpenBooking={() => openBooking()}
        />
        <ProgramSection lang={lang} onOpenBooking={() => openBooking()} />
        <ScheduleSection
          lang={lang}
          selectedCity={selectedCity}
          onSelectCity={handleSelectCity}
          onSelectSession={(id) => openBooking(id)}
          onOpenBooking={() => openBooking()}
        />
        <GallerySection lang={lang} />
        <FaqSection lang={lang} />
      </main>

      <Footer
        lang={lang}
        selectedCity={selectedCity}
        onOpenBooking={() => openBooking()}
      />

      <BookingModal
        isOpen={bookingOpen}
        lang={lang}
        selectedCity={selectedCity}
        initialSessionId={selectedSessionId}
        seatOverrides={seatOverrides}
        onSelectCity={handleSelectCity}
        onMarkSeats={handleMarkSeats}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}
