import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Loader2,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import {
  DEFAULT_CITY_ID,
  formatKgs,
  generateArenaSeats,
  getCityArena,
  type Language,
  type SeatItem,
  type SeatStatus,
  TOUR_CITIES,
  type TourCity,
  UI_TEXT,
  VENUE_INFO,
  ZONE_CONFIG,
  ZONE_ORDER,
  type ZoneId,
} from '../data/circusData';
import { ArenaSeatingMap } from './ArenaSeatingMap';
import { buildDemoTicketSvg, TicketQrCode } from './TicketQrCode';

type CheckoutMode = 'pay' | 'reserve';
type PaymentMethod = 'card' | 'qr';
type ModalStep = 'select' | 'checkout' | 'confirmed';
type PersistedSeatState = 'held' | 'booked';

interface BookingModalProps {
  isOpen: boolean;
  lang: Language;
  selectedCity: TourCity;
  initialSessionId: string;
  seatOverrides: Record<string, PersistedSeatState>;
  onSelectCity: (cityId: string) => void;
  onMarkSeats: (sessionKey: string, seatIds: string[], state: PersistedSeatState) => void;
  onClose: () => void;
}

interface ConfirmedBooking {
  mode: CheckoutMode;
  code: string;
  cityName: string;
  arenaName: string;
  sessionLabel: string;
  zoneBreakdown: Array<{ zoneId: ZoneId; count: number; price: number }>;
  seatLabels: string[];
  quantity: number;
  total: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  paymentMethod?: PaymentMethod;
}

const MAX_SEATS = 12;
const HOLD_DURATION_SECONDS = 15 * 60;

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function BookingModal({
  isOpen,
  lang,
  selectedCity,
  initialSessionId,
  seatOverrides,
  onSelectCity,
  onMarkSeats,
  onClose,
}: BookingModalProps) {
  const [step, setStep] = useState<ModalStep>('select');
  const [mode, setMode] = useState<CheckoutMode>('pay');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qr');
  const [sessionId, setSessionId] = useState<string>(
    initialSessionId || selectedCity.sessions[0]?.id || `${selectedCity.id}-preview`
  );
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState<number>(HOLD_DURATION_SECONDS);
  const [holdExpired, setHoldExpired] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{
    seats?: string;
    name?: string;
    phone?: string;
    email?: string;
  }>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const paymentTimerRef = useRef<number | null>(null);

  const selectedArena = useMemo(() => getCityArena(selectedCity), [selectedCity]);

  const selectedSession = useMemo(() => {
    if (selectedCity.sessions.length === 0) return null;
    return (
      selectedCity.sessions.find((s) => s.id === sessionId) ?? selectedCity.sessions[0]
    );
  }, [selectedCity.sessions, sessionId]);

  const sessionKey = selectedSession
    ? `${selectedCity.id}:${selectedSession.id}`
    : `${selectedCity.id}:preview`;

  const seats = useMemo(
    () => generateArenaSeats(selectedArena, sessionKey),
    [selectedArena, sessionKey]
  );

  const seatById = useMemo(() => {
    const map = new Map<string, SeatItem>();
    seats.forEach((s) => map.set(s.id, s));
    return map;
  }, [seats]);

  const getSeatStatus = useCallback(
    (seat: SeatItem): SeatStatus => {
      const override = seatOverrides[`${sessionKey}:${seat.id}`];
      if (override === 'booked' || seat.isBooked) return 'booked';
      if (override === 'held') return 'held';
      if (selectedSeatIds.includes(seat.id)) return 'selected';
      return 'available';
    },
    [seatOverrides, sessionKey, selectedSeatIds]
  );

  const selectedSeats = useMemo(() => {
    return selectedSeatIds
      .map((id) => seatById.get(id))
      .filter((s): s is SeatItem => {
        if (!s) return false;
        const override = seatOverrides[`${sessionKey}:${s.id}`];
        return !s.isBooked && override !== 'booked' && override !== 'held';
      })
      .sort((a, b) => (a.row === b.row ? a.number - b.number : a.row.localeCompare(b.row)));
  }, [selectedSeatIds, seatById, seatOverrides, sessionKey]);

  const totalPrice = useMemo(
    () => selectedSeats.reduce((sum, seat) => sum + ZONE_CONFIG[seat.zoneId].price, 0),
    [selectedSeats]
  );

  // Sync modal state when opened
  useEffect(() => {
    if (isOpen) {
      const firstId = selectedCity.sessions[0]?.id ?? `${selectedCity.id}-preview`;
      const matched = selectedCity.sessions.some((s) => s.id === initialSessionId);
      setSessionId(matched ? initialSessionId : firstId);
      setStep('select');
      setConfirmed(null);
      setErrors({});
      setHoldExpired(false);
      setHoldSecondsLeft(HOLD_DURATION_SECONDS);
      setIsProcessing(false);
      setDownloadedNotice(false);
    } else if (paymentTimerRef.current !== null) {
      window.clearTimeout(paymentTimerRef.current);
      paymentTimerRef.current = null;
    }
  }, [isOpen, initialSessionId, selectedCity.id, selectedCity.sessions]);

  // Keep session valid when city changes inside modal
  useEffect(() => {
    if (step === 'confirmed') return;
    if (
      selectedCity.sessions.length > 0 &&
      !selectedCity.sessions.some((s) => s.id === sessionId)
    ) {
      setSessionId(selectedCity.sessions[0].id);
    }
  }, [selectedCity, sessionId, step]);

  // Clean up seats when switching city/session
  useEffect(() => {
    if (step === 'confirmed') return;
    setSelectedSeatIds((prev) =>
      prev.filter((id) => {
        const seat = seatById.get(id);
        if (!seat || seat.isBooked) return false;
        const override = seatOverrides[`${sessionKey}:${id}`];
        return override !== 'booked' && override !== 'held';
      })
    );
  }, [seatById, seatOverrides, sessionKey, step]);

  // Lock body scroll and Escape handler
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, isProcessing, onClose]);

  // 15-minute live seat hold countdown while seats are held in checkout or desktop split view
  const isTimerActive =
    isOpen &&
    step !== 'confirmed' &&
    !holdExpired &&
    (step === 'checkout' || selectedSeats.length > 0);

  useEffect(() => {
    if (!isTimerActive) return;

    const interval = window.setInterval(() => {
      setHoldSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setHoldExpired(true);
          setSelectedSeatIds([]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isTimerActive]);

  const scrollToTop = () => {
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeCityInsideModal = (nextCityId: string) => {
    if (nextCityId === selectedCity.id) return;
    onSelectCity(nextCityId);
    setSelectedSeatIds([]);
    setHoldExpired(false);
    setHoldSecondsLeft(HOLD_DURATION_SECONDS);
    if (errors.seats) setErrors((prev) => ({ ...prev, seats: undefined }));
  };

  const handleToggleSeat = (seatId: string) => {
    if (!selectedCity.salesOpen) return;
    const seat = seatById.get(seatId);
    if (!seat) return;
    const status = getSeatStatus(seat);
    if (status === 'booked' || status === 'held') return;

    setHoldExpired(false);
    setSelectedSeatIds((prev) => {
      if (prev.length === 0 && !prev.includes(seatId)) {
        setHoldSecondsLeft(HOLD_DURATION_SECONDS);
      }
      if (prev.includes(seatId)) {
        return prev.filter((id) => id !== seatId);
      }
      if (prev.length >= MAX_SEATS) {
        return prev;
      }
      return [...prev, seatId];
    });
    if (errors.seats) setErrors((prev) => ({ ...prev, seats: undefined }));
  };

  const handleQuickAddFromZone = (zoneId: ZoneId) => {
    if (!selectedCity.salesOpen) return;
    if (selectedSeatIds.length >= MAX_SEATS) return;
    const nextSeat = seats.find(
      (s) => s.zoneId === zoneId && getSeatStatus(s) === 'available'
    );
    if (!nextSeat) return;
    setHoldExpired(false);
    setSelectedSeatIds((prev) => {
      if (prev.length === 0) setHoldSecondsLeft(HOLD_DURATION_SECONDS);
      return [...prev, nextSeat.id];
    });
    if (errors.seats) setErrors((prev) => ({ ...prev, seats: undefined }));
  };

  const handleClearSeats = () => {
    setSelectedSeatIds([]);
    setHoldSecondsLeft(HOLD_DURATION_SECONDS);
    setHoldExpired(false);
  };

  const handleProceedToCheckout = () => {
    if (!selectedCity.salesOpen || !selectedSession) return;
    if (selectedSeats.length === 0) {
      setErrors({ seats: UI_TEXT.modal.errorSeats[lang] });
      return;
    }
    setErrors({});
    setHoldExpired(false);
    setStep('checkout');
    scrollToTop();
  };

  const handleBackToSelect = () => {
    setErrors({});
    setHoldExpired(false);
    setIsProcessing(false);
    setStep('select');
    scrollToTop();
  };

  const buildOrderPayload = (code: string, targetMode: CheckoutMode): ConfirmedBooking => {
    const counts = new Map<ZoneId, number>();
    selectedSeats.forEach((seat) => {
      counts.set(seat.zoneId, (counts.get(seat.zoneId) ?? 0) + 1);
    });

    const zoneBreakdown = ZONE_ORDER.filter((id) => counts.has(id)).map((zoneId) => ({
      zoneId,
      count: counts.get(zoneId) ?? 0,
      price: ZONE_CONFIG[zoneId].price,
    }));

    return {
      mode: targetMode,
      code,
      cityName: selectedCity.name[lang],
      arenaName: selectedCity.venueName[lang],
      sessionLabel: selectedSession
        ? `${selectedSession.dateLabel[lang]} (${selectedSession.dayShort[lang]}), ${selectedSession.time}`
        : selectedCity.dateRangeLabel[lang],
      zoneBreakdown,
      seatLabels: selectedSeats.map((s) => s.label),
      quantity: selectedSeats.length,
      total: totalPrice,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim() || undefined,
      paymentMethod: targetMode === 'pay' ? paymentMethod : undefined,
    };
  };

  const handleSubmitCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (holdExpired || isProcessing || !selectedCity.salesOpen) return;

    const nextErrors: { seats?: string; name?: string; phone?: string; email?: string } = {};
    const trimmedName = name.trim();
    const digitsOnly = phone.replace(/\D/g, '');
    const trimmedEmail = email.trim();

    if (selectedSeats.length === 0) {
      nextErrors.seats = UI_TEXT.modal.errorSeats[lang];
    }
    if (trimmedName.length < 2) {
      nextErrors.name = UI_TEXT.modal.errorName[lang];
    }
    if (digitsOnly.length < 9) {
      nextErrors.phone = UI_TEXT.modal.errorPhone[lang];
    }
    if (mode === 'pay' && trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = UI_TEXT.modal.errorEmail[lang];
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.seats && step === 'checkout') setStep('select');
      return;
    }

    setErrors({});
    const code = `AD-${Math.floor(1000 + Math.random() * 9000)}`;
    const seatIdsToLock = selectedSeats.map((s) => s.id);

    if (mode === 'pay') {
      setIsProcessing(true);
      paymentTimerRef.current = window.setTimeout(() => {
        const order = buildOrderPayload(code, 'pay');
        onMarkSeats(sessionKey, seatIdsToLock, 'booked');
        setSelectedSeatIds([]);
        setConfirmed(order);
        setIsProcessing(false);
        setStep('confirmed');
        scrollToTop();
      }, 1150);
    } else {
      const order = buildOrderPayload(code, 'reserve');
      onMarkSeats(sessionKey, seatIdsToLock, 'held');
      setSelectedSeatIds([]);
      setConfirmed(order);
      setStep('confirmed');
      scrollToTop();
    }
  };

  const handleDownloadDemoTicket = (order: ConfirmedBooking) => {
    const zonesText = order.zoneBreakdown
      .map((z) => `${ZONE_CONFIG[z.zoneId].name[lang]} × ${z.count}`)
      .join(' · ');
    const paymentLabel =
      order.paymentMethod === 'qr'
        ? `${UI_TEXT.modal.payQrTitle[lang]} (${UI_TEXT.modal.payQrSub})`
        : `${UI_TEXT.modal.payCardTitle[lang]} (${UI_TEXT.modal.payCardSub})`;

    const svgContent = buildDemoTicketSvg({
      brand: UI_TEXT.brand[lang],
      code: order.code,
      arenaName: `${order.cityName} · ${order.arenaName}`,
      sessionLabel: order.sessionLabel,
      zonesText,
      seatsText: `${UI_TEXT.modal.summarySeats[lang]}: ${order.seatLabels.join(', ')}`,
      totalText: formatKgs(order.total),
      customerName: order.customerName,
      paymentLabel,
      demoNotice: UI_TEXT.modal.demoPaymentBadge[lang],
    });

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ticket-${order.code}-demo.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadedNotice(true);
  };

  const buildWhatsappLink = (order: ConfirmedBooking) => {
    const zonesLine = order.zoneBreakdown
      .map(
        (z) =>
          `${ZONE_CONFIG[z.zoneId].name[lang]} (${formatKgs(z.price)}) × ${z.count}`
      )
      .join(', ');

    const message =
      lang === 'ky'
        ? [
            `Саламатсызбы! «${UI_TEXT.brand.ky}» цирк шоусуна билет брондогум келет (ДЕМО).`,
            `Номер: ${order.code}`,
            `Шаар: ${order.cityName}`,
            `Арена: ${order.arenaName}`,
            `Сеанс: ${order.sessionLabel}`,
            `Зона: ${zonesLine}`,
            `Орундар: ${order.seatLabels.join(', ')} (${order.quantity} ${UI_TEXT.modal.pcs.ky})`,
            `Жалпы сумма: ${formatKgs(order.total)}`,
            `Аты: ${order.customerName}`,
            `Телефон: ${order.customerPhone}`,
          ].join('\n')
        : [
            `Здравствуйте! Хочу забронировать билеты на шоу «${UI_TEXT.brand.ru}» (ДЕМО).`,
            `Номер заявки: ${order.code}`,
            `Город: ${order.cityName}`,
            `Арена: ${order.arenaName}`,
            `Сеанс: ${order.sessionLabel}`,
            `Зона: ${zonesLine}`,
            `Места: ${order.seatLabels.join(', ')} (${order.quantity} ${UI_TEXT.modal.pcs.ru})`,
            `Итого: ${formatKgs(order.total)}`,
            `Имя: ${order.customerName}`,
            `Телефон: ${order.customerPhone}`,
          ].join('\n');

    return `https://wa.me/${VENUE_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const handleBookMore = () => {
    setConfirmed(null);
    setSelectedSeatIds([]);
    setDownloadedNotice(false);
    setHoldExpired(false);
    setHoldSecondsLeft(HOLD_DURATION_SECONDS);
    setErrors({});
    setStep('select');
    scrollToTop();
  };

  if (!isOpen) return null;

  const headerTitle =
    step === 'confirmed' && confirmed
      ? confirmed.mode === 'pay'
        ? UI_TEXT.modal.eTicketTitle[lang]
        : UI_TEXT.modal.successTitle[lang]
      : UI_TEXT.modal.title[lang];

  const headerSubtitle =
    step === 'checkout' || (step === 'confirmed' && confirmed?.mode === 'pay')
      ? UI_TEXT.modal.demoPaymentBadge[lang]
      : `${selectedCity.venueName[lang]} · ${UI_TEXT.modal.demoBadge[lang]}`;

  const renderCheckoutPanel = (formId: string, showBackLink: boolean) => (
    <div className="space-y-4 min-w-0">
      {/* Back link (mobile) + 15-minute Seat Hold Timer */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {showBackLink && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleBackToSelect}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E5E2DC]/80 hover:text-[#FFCA28] min-h-[44px] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{UI_TEXT.modal.backToSeats[lang]}</span>
          </button>
        )}

        {(selectedSeats.length > 0 || step === 'checkout' || holdExpired) && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${
              holdExpired
                ? 'bg-red-500/15 border-red-400/50 text-red-200'
                : holdSecondsLeft < 120
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                  : 'bg-[#1C1650]/85 border-[#FFC107]/35 text-[#FFCA28]'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{UI_TEXT.modal.holdTimerLabel[lang]}:</span>
            <span className="font-display text-base font-bold tabular-nums">
              {formatTimer(holdSecondsLeft)}
            </span>
          </div>
        )}
      </div>

      {holdExpired ? (
        <div className="rounded-2xl bg-red-500/10 border border-red-400/40 p-5 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-300 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-bold text-[#F8F6F0]">
            {UI_TEXT.modal.holdExpiredTitle[lang]}
          </h3>
          <p className="text-xs sm:text-sm text-[#E5E2DC]/80">
            {UI_TEXT.modal.holdExpiredText[lang]}
          </p>
          <button
            type="button"
            onClick={handleBackToSelect}
            className="gold-cta inline-flex items-center justify-center px-5 py-3 rounded-xl text-sm font-bold min-h-[46px] cursor-pointer"
          >
            {UI_TEXT.modal.holdExpiredBtn[lang]}
          </button>
        </div>
      ) : (
        <form id={formId} onSubmit={handleSubmitCheckout} className="space-y-4" noValidate>
          {/* Mode Toggle Tabs */}
          <div
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B0F2F]/85 border border-white/12 rounded-xl"
            role="tablist"
            aria-label={UI_TEXT.modal.stepModeTitle[lang]}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'pay'}
              disabled={isProcessing}
              onClick={() => {
                setMode('pay');
                setErrors({});
              }}
              className={`py-2.5 px-2.5 rounded-lg text-xs font-bold transition-colors min-h-[46px] cursor-pointer ${
                mode === 'pay'
                  ? 'bg-[#FFC107] text-[#0B0F2F]'
                  : 'text-[#E5E2DC]/75 hover:text-white'
              }`}
            >
              {UI_TEXT.modal.modePay[lang]}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'reserve'}
              disabled={isProcessing}
              onClick={() => {
                setMode('reserve');
                setErrors({});
              }}
              className={`py-2.5 px-2.5 rounded-lg text-xs font-bold transition-colors min-h-[46px] cursor-pointer ${
                mode === 'reserve'
                  ? 'bg-[#10B981] text-[#042F2E]'
                  : 'text-[#E5E2DC]/75 hover:text-white'
              }`}
            >
              {UI_TEXT.modal.modeReserve[lang]}
            </button>
          </div>

          {/* Order Summary Card */}
          <div className="rounded-xl bg-[#0B0F2F]/80 border border-white/12 p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#F8F6F0] truncate">
                  {selectedCity.name[lang]} · {selectedCity.venueName[lang]}
                </div>
                {selectedSession && (
                  <div className="text-xs text-[#E5E2DC]/70 mt-0.5">
                    {selectedSession.dateLabel[lang]} ({selectedSession.dayShort[lang]}) ·{' '}
                    {selectedSession.time}
                  </div>
                )}
              </div>
              <div className="text-right shrink-0">
                <div className="font-display text-2xl font-bold text-[#FFCA28] tabular-nums leading-none">
                  {formatKgs(totalPrice)}
                </div>
              </div>
            </div>

            {selectedSeats.length > 0 ? (
              <div className="flex flex-wrap gap-1 pt-1">
                {selectedSeats.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold text-[#F8F6F0] tabular-nums"
                    style={{
                      backgroundColor: ZONE_CONFIG[s.zoneId].surfaceTint,
                      border: `1px solid ${ZONE_CONFIG[s.zoneId].borderTint}`,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: ZONE_CONFIG[s.zoneId].color }}
                      aria-hidden="true"
                    />
                    {s.label}
                  </span>
                ))}
              </div>
            ) : (
              <p className={`text-xs ${errors.seats ? 'text-red-300 font-medium' : 'text-[#E5E2DC]/55'}`}>
                {errors.seats || UI_TEXT.seating.noneSelected[lang]}
              </p>
            )}
          </div>

          {/* Demo safety banner */}
          <div className="rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 px-3 py-2 flex items-center gap-2 text-[11px] text-[#FDE68A] font-medium">
            <ShieldCheck className="w-4 h-4 text-[#FFCA28] shrink-0" aria-hidden="true" />
            <span>{UI_TEXT.modal.demoPaymentBadge[lang]}</span>
          </div>

          {mode === 'pay' ? (
            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold tracking-wide text-[#FFCA28] mb-2">
                  {UI_TEXT.modal.paymentMethodLabel[lang]}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    aria-pressed={paymentMethod === 'card'}
                    className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all min-h-[56px] cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'bg-[#FFC107]/15 border-[#FFC107]'
                        : 'bg-[#0B0F2F]/65 border-white/12 hover:border-white/30'
                    }`}
                  >
                    <CreditCard
                      className={`w-5 h-5 shrink-0 ${
                        paymentMethod === 'card' ? 'text-[#FFCA28]' : 'text-[#E5E2DC]/60'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#F8F6F0] truncate">
                        {UI_TEXT.modal.payCardTitle[lang]}
                      </div>
                      <div className="text-[11px] text-[#E5E2DC]/65 truncate">
                        {UI_TEXT.modal.payCardSub}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qr')}
                    aria-pressed={paymentMethod === 'qr'}
                    className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all min-h-[56px] cursor-pointer ${
                      paymentMethod === 'qr'
                        ? 'bg-[#FFC107]/15 border-[#FFC107]'
                        : 'bg-[#0B0F2F]/65 border-white/12 hover:border-white/30'
                    }`}
                  >
                    <QrCode
                      className={`w-5 h-5 shrink-0 ${
                        paymentMethod === 'qr' ? 'text-[#FFCA28]' : 'text-[#E5E2DC]/60'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#F8F6F0] truncate">
                        {UI_TEXT.modal.payQrTitle[lang]}
                      </div>
                      <div className="text-[11px] text-[#E5E2DC]/65 truncate">
                        {UI_TEXT.modal.payQrSub}
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-[#E5E2DC]/70 space-y-0.5 px-0.5">
                <p className="text-[#F8F6F0]/90 font-medium">
                  {UI_TEXT.modal.payInstantNote[lang]}
                </p>
                <p className="text-[#E5E2DC]/60">{UI_TEXT.modal.refundPolicyNote[lang]}</p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#10B981]/12 border border-[#10B981]/35 p-3 text-xs text-[#D1FAE5] leading-relaxed">
              {UI_TEXT.modal.reservePolicyNote[lang]}
            </div>
          )}

          {/* Contact Fields */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor={`${formId}-name`}
                className="block text-xs text-[#E5E2DC]/75 mb-1"
              >
                {UI_TEXT.modal.nameLabel[lang]}
              </label>
              <input
                id={`${formId}-name`}
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                }}
                placeholder={UI_TEXT.modal.namePlaceholder[lang]}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F2F] border text-base text-[#F8F6F0] placeholder:text-[#E5E2DC]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] min-h-[48px] ${
                  errors.name ? 'border-red-400' : 'border-white/15'
                }`}
              />
              {errors.name && <p className="text-xs text-red-300 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label
                htmlFor={`${formId}-phone`}
                className="block text-xs text-[#E5E2DC]/75 mb-1"
              >
                {UI_TEXT.modal.phoneLabel[lang]}
              </label>
              <input
                id={`${formId}-phone`}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                }}
                placeholder={UI_TEXT.modal.phonePlaceholder}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F2F] border text-base text-[#F8F6F0] placeholder:text-[#E5E2DC]/35 tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] min-h-[48px] ${
                  errors.phone ? 'border-red-400' : 'border-white/15'
                }`}
              />
              {errors.phone && <p className="text-xs text-red-300 mt-1">{errors.phone}</p>}
            </div>

            {mode === 'pay' && (
              <div>
                <label
                  htmlFor={`${formId}-email`}
                  className="block text-xs text-[#E5E2DC]/75 mb-1"
                >
                  {UI_TEXT.modal.emailLabel[lang]}
                </label>
                <input
                  id={`${formId}-email`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  placeholder={UI_TEXT.modal.emailPlaceholder}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F2F] border text-base text-[#F8F6F0] placeholder:text-[#E5E2DC]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] min-h-[48px] ${
                    errors.email ? 'border-red-400' : 'border-white/15'
                  }`}
                />
                {errors.email && <p className="text-xs text-red-300 mt-1">{errors.email}</p>}
              </div>
            )}
          </div>

          {/* Inline Submit Button (desktop panel & mobile checkout) */}
          <button
            type="submit"
            disabled={isProcessing || !selectedCity.salesOpen || selectedSeats.length === 0}
            className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm sm:text-base font-bold min-h-[52px] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              mode === 'pay'
                ? 'gold-cta'
                : 'bg-[#25D366] hover:bg-[#20bd5a] text-[#052E16] shadow-[0_10px_28px_-6px_rgba(37,211,102,0.45)]'
            }`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
                <span>{UI_TEXT.modal.processingPay[lang]}</span>
              </>
            ) : mode === 'pay' ? (
              <>
                <CreditCard className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  {UI_TEXT.modal.paySubmitPrefix[lang]} — {formatKgs(totalPrice)}
                </span>
              </>
            ) : (
              <>
                <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{UI_TEXT.modal.reserveSubmit[lang]}</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050718]/86 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-x-clip"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={() => {
        if (!isProcessing) onClose();
      }}
    >
      <div
        className="animate-modal-in relative w-full sm:max-w-3xl lg:max-w-6xl max-h-[94svh] flex flex-col bg-[#11153A] border border-[#FFC107]/30 rounded-t-3xl sm:rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-6 pt-4 pb-3.5 border-b border-white/10 shrink-0 bg-[#141944]">
          <div className="min-w-0">
            <h2
              id="booking-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-[#F8F6F0] leading-tight truncate"
            >
              {headerTitle}
            </h2>
            <p className="inline-flex items-center gap-1.5 text-xs text-[#FFCA28]/95 mt-1 font-medium max-w-full">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{headerSubtitle}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
            aria-label={UI_TEXT.gallery.closeLabel[lang]}
            className="w-11 h-11 rounded-full bg-white/8 hover:bg-white/15 disabled:opacity-40 text-[#F8F6F0] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div
          ref={scrollBodyRef}
          className="overflow-y-auto overflow-x-clip px-4 sm:px-6 pt-4 sm:pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:pb-5 scroll-pb-28 flex-1"
        >
          {step === 'select' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: City + Session + Zoomable Seating Map */}
              <div className="lg:col-span-7 space-y-5 min-w-0">
                <div>
                  <p className="text-xs font-bold tracking-wide text-[#FFCA28] mb-2">
                    {UI_TEXT.modal.stepCity[lang]}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {TOUR_CITIES.map((city) => {
                      const active = city.id === selectedCity.id;
                      return (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => handleChangeCityInsideModal(city.id)}
                          aria-pressed={active}
                          className={`flex flex-col items-start gap-0.5 px-2.5 py-2 rounded-xl border text-left transition-all min-h-[50px] min-w-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] ${
                            active
                              ? 'bg-[#FFC107]/16 border-[#FFC107] text-[#F8F6F0]'
                              : 'bg-[#0B0F2F]/65 border-white/12 text-[#E5E2DC]/80 hover:border-white/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 w-full min-w-0">
                            <span className="text-xs font-bold truncate">{city.name[lang]}</span>
                            {!city.salesOpen && (
                              <span className="text-[9px] font-bold text-[#FDE68A] bg-[#F59E0B]/20 px-1 py-0.5 rounded shrink-0">
                                {UI_TEXT.city.comingSoonBadge[lang]}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-[#E5E2DC]/60 truncate w-full">
                            {city.dateRangeLabel[lang]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 flex items-start gap-2 text-xs text-[#E5E2DC]/75 px-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#FFCA28] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="min-w-0 break-words">
                      <strong className="text-[#F8F6F0]">{selectedCity.venueName[lang]}</strong> ·{' '}
                      {selectedCity.address[lang]}
                    </span>
                  </div>
                </div>

                {!selectedCity.salesOpen ? (
                  <div className="rounded-xl bg-[#F59E0B]/12 border border-[#F59E0B]/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <CalendarDays className="w-5 h-5 text-[#FFCA28] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <div className="text-sm font-bold text-[#F8F6F0]">
                          {UI_TEXT.schedule.comingSoonTitle[lang]}
                        </div>
                        <p className="text-xs text-[#FDE68A]/90 mt-0.5">
                          {UI_TEXT.city.modalSalesSoonNotice[lang]}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleChangeCityInsideModal(DEFAULT_CITY_ID)}
                      className="shrink-0 px-3.5 py-2.5 rounded-lg bg-[#FFC107] text-[#0B0F2F] text-xs font-bold min-h-[44px] whitespace-nowrap cursor-pointer hover:brightness-105"
                    >
                      {UI_TEXT.city.switchOpenCity[lang]}
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-bold tracking-wide text-[#FFCA28] mb-2">
                      {UI_TEXT.modal.stepSession[lang]}
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {selectedCity.sessions.map((s) => {
                        const active = s.id === selectedSession?.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSessionId(s.id)}
                            aria-pressed={active}
                            className={`px-2 py-2 rounded-xl border text-left transition-colors min-h-[52px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] ${
                              active
                                ? 'bg-[#FFC107]/16 border-[#FFC107] text-[#F8F6F0]'
                                : 'bg-[#0B0F2F]/65 border-white/12 text-[#E5E2DC]/80 hover:border-white/30'
                            }`}
                          >
                            <div className="text-xs font-bold tabular-nums whitespace-nowrap">
                              {s.dateLabel[lang]}
                            </div>
                            <div className="text-xs font-semibold text-[#FFCA28] tabular-nums mt-0.5">
                              {s.time}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold tracking-wide text-[#FFCA28] mb-2">
                    {UI_TEXT.modal.stepSeats[lang]}
                  </p>
                  <ArenaSeatingMap
                    arena={selectedArena}
                    seats={seats}
                    selectedSeatIds={selectedSeatIds}
                    getSeatStatus={getSeatStatus}
                    lang={lang}
                    maxSeats={MAX_SEATS}
                    error={errors.seats}
                    onToggleSeat={handleToggleSeat}
                    onQuickAddFromZone={handleQuickAddFromZone}
                    onClearSeats={handleClearSeats}
                  />
                </div>
              </div>

              {/* Right Column (Desktop 2-Column Checkout Panel) */}
              <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-0 rounded-2xl bg-[#141840]/90 border border-white/12 p-5 min-w-0">
                {selectedCity.salesOpen ? (
                  renderCheckoutPanel('desktop-checkout-form', false)
                ) : (
                  <div className="py-8 text-center space-y-3">
                    <CalendarDays className="w-8 h-8 text-[#FFCA28] mx-auto" aria-hidden="true" />
                    <h3 className="font-display text-2xl font-bold text-[#F8F6F0]">
                      {UI_TEXT.schedule.comingSoonTitle[lang]}
                    </h3>
                    <p className="text-xs text-[#E5E2DC]/75 leading-relaxed">
                      {selectedCity.comingSoonNote?.[lang]}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleChangeCityInsideModal(DEFAULT_CITY_ID)}
                      className="gold-cta-sm inline-flex items-center justify-center px-5 py-3 rounded-xl text-sm font-bold min-h-[44px] cursor-pointer"
                    >
                      {UI_TEXT.city.switchOpenCity[lang]}
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Checkout Mode Preview Toggle */}
              {selectedCity.salesOpen && (
                <div className="lg:hidden space-y-2">
                  <p className="text-xs font-bold tracking-wide text-[#FFCA28]">
                    {UI_TEXT.modal.stepModeTitle[lang]}
                  </p>
                  <div className="grid grid-cols-2 gap-2" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'pay'}
                      onClick={() => setMode('pay')}
                      className={`px-3 py-3 rounded-xl border text-left transition-all min-h-[56px] cursor-pointer ${
                        mode === 'pay'
                          ? 'bg-[#FFC107]/16 border-[#FFC107] text-[#F8F6F0]'
                          : 'bg-[#0B0F2F]/65 border-white/12 text-[#E5E2DC]/80'
                      }`}
                    >
                      <div className="text-xs font-bold">{UI_TEXT.modal.modePay[lang]}</div>
                      <div className="text-[10px] text-[#E5E2DC]/65 mt-0.5 truncate">
                        {UI_TEXT.modal.modePayHint[lang]}
                      </div>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'reserve'}
                      onClick={() => setMode('reserve')}
                      className={`px-3 py-3 rounded-xl border text-left transition-all min-h-[56px] cursor-pointer ${
                        mode === 'reserve'
                          ? 'bg-[#10B981]/16 border-[#10B981] text-[#F8F6F0]'
                          : 'bg-[#0B0F2F]/65 border-white/12 text-[#E5E2DC]/80'
                      }`}
                    >
                      <div className="text-xs font-bold">{UI_TEXT.modal.modeReserve[lang]}</div>
                      <div className="text-[10px] text-[#E5E2DC]/65 mt-0.5 truncate">
                        {UI_TEXT.modal.modeReserveHint[lang]}
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 'checkout' && (
            <div className="max-w-xl mx-auto">
              {renderCheckoutPanel('mobile-checkout-form', true)}
            </div>
          )}

          {step === 'confirmed' && confirmed && (
            <div className="space-y-5 max-w-lg mx-auto py-1">
              {confirmed.mode === 'pay' ? (
                <>
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-full bg-[#FFC107]/18 border border-[#FFC107]/45 flex items-center justify-center text-[#FFCA28] mb-2.5">
                      <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <p className="text-xs sm:text-sm text-[#E5E2DC]/80 max-w-md leading-relaxed">
                      {UI_TEXT.modal.eTicketSubtitle[lang]}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-gradient-to-br from-[#1C144A] via-[#11153A] to-[#0B0F2F] border border-[#FFC107]/45 overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.5)]">
                    <div className="p-5 flex flex-col items-center text-center border-b border-dashed border-[#FFC107]/35">
                      <TicketQrCode value={confirmed.code} size={142} />
                      <div className="font-display text-2xl font-bold text-[#FFCA28] tabular-nums tracking-wider mt-3">
                        {confirmed.code}
                      </div>
                      <div className="text-xs text-[#E5E2DC]/75 mt-0.5">
                        {UI_TEXT.brand[lang]} · {confirmed.cityName}
                      </div>
                      <div className="text-[11px] text-[#E5E2DC]/60 mt-0.5">
                        {confirmed.arenaName}
                      </div>
                    </div>

                    <div className="p-5 space-y-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#E5E2DC]/65">{UI_TEXT.modal.summaryCity[lang]}</span>
                        <span className="font-semibold text-[#F8F6F0] text-right">
                          {confirmed.cityName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#E5E2DC]/65">
                          {UI_TEXT.modal.summarySession[lang]}
                        </span>
                        <span className="font-semibold text-[#F8F6F0] text-right">
                          {confirmed.sessionLabel}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[#E5E2DC]/65 shrink-0">
                          {UI_TEXT.modal.summaryZones[lang]}
                        </span>
                        <div className="flex flex-col items-end gap-1">
                          {confirmed.zoneBreakdown.map((z) => (
                            <span
                              key={z.zoneId}
                              className="inline-flex items-center gap-1.5 font-semibold text-[#F8F6F0] tabular-nums text-right"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: ZONE_CONFIG[z.zoneId].color }}
                                aria-hidden="true"
                              />
                              {ZONE_CONFIG[z.zoneId].name[lang]} ({formatKgs(z.price)}) × {z.count}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[#E5E2DC]/65 shrink-0">
                          {UI_TEXT.modal.summarySeats[lang]}
                        </span>
                        <span className="font-bold text-[#FFCA28] text-right tabular-nums">
                          {confirmed.seatLabels.join(', ')} ({confirmed.quantity}{' '}
                          {UI_TEXT.modal.pcs[lang]})
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#E5E2DC]/65">
                          {UI_TEXT.modal.summaryPayment[lang]}
                        </span>
                        <span className="font-medium text-[#F8F6F0] text-right">
                          {confirmed.paymentMethod === 'qr'
                            ? UI_TEXT.modal.payQrTitle[lang]
                            : UI_TEXT.modal.payCardTitle[lang]}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                        <span className="text-[#E5E2DC]/80 font-semibold">
                          {UI_TEXT.modal.summaryTotal[lang]}
                        </span>
                        <span className="font-display text-2xl font-bold text-[#FFCA28] tabular-nums">
                          {formatKgs(confirmed.total)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleDownloadDemoTicket(confirmed)}
                      className="gold-cta w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-bold min-h-[52px] cursor-pointer"
                    >
                      <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>{UI_TEXT.modal.downloadTicketBtn[lang]}</span>
                    </button>
                    {downloadedNotice && (
                      <p className="text-xs text-center text-[#6EE7B7] font-medium">
                        {UI_TEXT.modal.downloadedNotice[lang]}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleBookMore}
                      className="w-full py-3 rounded-xl text-sm font-semibold text-[#E5E2DC]/80 hover:text-white bg-white/6 hover:bg-white/12 transition-colors min-h-[44px] cursor-pointer"
                    >
                      {UI_TEXT.modal.newBooking[lang]}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col items-center text-center pt-1">
                    <div className="w-14 h-14 rounded-full bg-[#25D366]/15 border border-[#25D366]/40 flex items-center justify-center text-[#4ADE80] mb-3">
                      <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <p className="text-sm text-[#E5E2DC]/85 leading-relaxed max-w-md">
                      {UI_TEXT.modal.successSubtitle[lang]}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#0B0F2F]/80 border border-white/12 p-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                      <span className="text-[#E5E2DC]/65">{UI_TEXT.modal.orderCode[lang]}</span>
                      <span className="font-display text-lg font-bold text-[#FFCA28] tabular-nums">
                        {confirmed.code}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#E5E2DC]/65">{UI_TEXT.modal.summaryCity[lang]}</span>
                      <span className="font-semibold text-[#F8F6F0] text-right">
                        {confirmed.cityName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#E5E2DC]/65">{UI_TEXT.modal.summaryArena[lang]}</span>
                      <span className="font-semibold text-[#F8F6F0] text-right">
                        {confirmed.arenaName}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#E5E2DC]/65">
                        {UI_TEXT.modal.summarySession[lang]}
                      </span>
                      <span className="font-semibold text-[#F8F6F0] text-right">
                        {confirmed.sessionLabel}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#E5E2DC]/65 shrink-0">
                        {UI_TEXT.modal.summaryZones[lang]}
                      </span>
                      <div className="flex flex-col items-end gap-1">
                        {confirmed.zoneBreakdown.map((z) => (
                          <span
                            key={z.zoneId}
                            className="inline-flex items-center gap-1.5 font-semibold text-[#F8F6F0] tabular-nums text-right"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: ZONE_CONFIG[z.zoneId].color }}
                              aria-hidden="true"
                            />
                            {ZONE_CONFIG[z.zoneId].name[lang]} ({formatKgs(z.price)}) × {z.count}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[#E5E2DC]/65 shrink-0">
                        {UI_TEXT.modal.summarySeats[lang]}
                      </span>
                      <span className="font-semibold text-[#FFCA28] text-right tabular-nums">
                        {confirmed.seatLabels.join(', ')} ({confirmed.quantity}{' '}
                        {UI_TEXT.modal.pcs[lang]})
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                      <span className="text-[#E5E2DC]/80 font-semibold">
                        {UI_TEXT.modal.summaryTotal[lang]}
                      </span>
                      <span className="font-display text-2xl font-bold text-[#FFCA28] tabular-nums">
                        {formatKgs(confirmed.total)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-1">
                    <a
                      href={buildWhatsappLink(confirmed)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#052E16] text-base font-bold min-h-[52px] transition-colors shadow-[0_10px_28px_-6px_rgba(37,211,102,0.45)]"
                    >
                      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>{UI_TEXT.modal.sendWhatsapp[lang]}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleBookMore}
                      className="w-full py-3 rounded-xl text-sm font-semibold text-[#E5E2DC]/80 hover:text-white bg-white/6 hover:bg-white/12 transition-colors min-h-[44px] cursor-pointer"
                    >
                      {UI_TEXT.modal.newBooking[lang]}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Mobile Sticky Bottom Action Bar (hidden on desktop split view) */}
        {step === 'select' && (
          <div className="lg:hidden shrink-0 px-4 sm:px-6 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-[#141944] flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs text-[#E5E2DC]/80 truncate tabular-nums">
                {selectedCity.salesOpen
                  ? selectedSeats.length > 0
                    ? `${selectedSeats.length} ${
                        selectedSeats.length === 1
                          ? UI_TEXT.seating.seatSingular[lang]
                          : UI_TEXT.seating.seatWord[lang]
                      } · ${selectedSeats.map((s) => s.label).join(', ')}`
                    : UI_TEXT.modal.totalLabel[lang]
                  : `${selectedCity.name[lang]} · ${UI_TEXT.city.comingSoonBadge[lang]}`}
              </div>
              <div className="font-display text-2xl font-bold text-[#FFCA28] tabular-nums leading-none mt-0.5 truncate">
                {selectedCity.salesOpen
                  ? formatKgs(totalPrice)
                  : selectedCity.dateRangeLabel[lang]}
              </div>
            </div>
            <button
              type="button"
              disabled={!selectedCity.salesOpen}
              onClick={handleProceedToCheckout}
              className="gold-cta inline-flex items-center justify-center gap-1.5 px-5 py-3.5 rounded-xl text-sm font-bold min-h-[48px] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {selectedCity.salesOpen
                  ? UI_TEXT.modal.continueBtn[lang]
                  : UI_TEXT.city.comingSoonBadge[lang]}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
