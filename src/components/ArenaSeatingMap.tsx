import { type TouchEvent, useMemo, useRef, useState } from 'react';
import { Plus, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  type ArenaConfig,
  formatKgs,
  type Language,
  type SeatItem,
  type SeatStatus,
  UI_TEXT,
  ZONE_CONFIG,
  ZONE_ORDER,
  type ZoneId,
} from '../data/circusData';

interface ArenaSeatingMapProps {
  arena: ArenaConfig;
  seats: SeatItem[];
  selectedSeatIds: string[];
  getSeatStatus: (seat: SeatItem) => SeatStatus;
  lang: Language;
  maxSeats: number;
  error?: string;
  onToggleSeat: (seatId: string) => void;
  onQuickAddFromZone: (zoneId: ZoneId) => void;
  onClearSeats: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.1;
const ZOOM_STEP = 0.35;

export function ArenaSeatingMap({
  arena,
  seats,
  selectedSeatIds,
  getSeatStatus,
  lang,
  maxSeats,
  error,
  onToggleSeat,
  onQuickAddFromZone,
  onClearSeats,
}: ArenaSeatingMapProps) {
  const [activeZone, setActiveZone] = useState<ZoneId | null>(null);
  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);

  const seatById = useMemo(() => {
    const map = new Map<string, SeatItem>();
    seats.forEach((s) => map.set(s.id, s));
    return map;
  }, [seats]);

  const selectedSeats = useMemo(() => {
    return selectedSeatIds
      .map((id) => seatById.get(id))
      .filter((s): s is SeatItem => Boolean(s && getSeatStatus(s) === 'selected'))
      .sort((a, b) => (a.row === b.row ? a.number - b.number : a.row.localeCompare(b.row)));
  }, [selectedSeatIds, seatById, getSeatStatus]);

  const zoneStats = useMemo(() => {
    const stats: Record<ZoneId, { available: number; total: number }> = {
      vip: { available: 0, total: 0 },
      central: { available: 0, total: 0 },
      side: { available: 0, total: 0 },
      balcony: { available: 0, total: 0 },
    };
    seats.forEach((seat) => {
      stats[seat.zoneId].total += 1;
      const status = getSeatStatus(seat);
      if (status === 'available' || status === 'selected') {
        stats[seat.zoneId].available += 1;
      }
    });
    return stats;
  }, [seats, getSeatStatus]);

  const hoveredSeat = hoveredSeatId ? seatById.get(hoveredSeatId) ?? null : null;
  const hoveredStatus = hoveredSeat ? getSeatStatus(hoveredSeat) : null;
  const cx = arena.viewBoxWidth / 2;
  const cy = arena.viewBoxHeight / 2;
  const atMax = selectedSeatIds.length >= maxSeats;

  const canQuickAddActiveZone =
    activeZone !== null &&
    !atMax &&
    seats.some((s) => s.zoneId === activeZone && getSeatStatus(s) === 'available');

  const clampZoom = (val: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(val.toFixed(2))));

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = zoom;
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current !== null) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (dist > 0) {
        setZoom(clampZoom(pinchStartZoomRef.current * (dist / pinchStartDistRef.current)));
      }
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
  };

  return (
    <div className="space-y-3 min-w-0">
      {/* Compact Color Legend (single source of truth from ZONE_CONFIG) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {ZONE_ORDER.map((zoneId) => {
          const zone = ZONE_CONFIG[zoneId];
          const isFocused = activeZone === zoneId;
          const freeCount = zoneStats[zoneId].available;

          return (
            <button
              key={zoneId}
              type="button"
              onClick={() => setActiveZone((prev) => (prev === zoneId ? null : zoneId))}
              aria-pressed={isFocused}
              className="flex flex-col items-start gap-0.5 px-3 py-2 rounded-xl border text-left transition-all min-h-[54px] min-w-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                backgroundColor: isFocused ? zone.surfaceTint : 'rgba(11, 15, 47, 0.72)',
                borderColor: isFocused ? zone.color : 'rgba(255, 255, 255, 0.12)',
              }}
            >
              <div className="flex items-center gap-2 w-full min-w-0">
                <span
                  className="w-3 h-3 rounded-full shrink-0 ring-1 ring-white/25"
                  style={{ backgroundColor: zone.color }}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold text-[#F8F6F0] truncate">
                  {zone.name[lang]}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 w-full pl-5 min-w-0">
                <span className="text-xs font-bold tabular-nums whitespace-nowrap" style={{ color: zone.hoverColor }}>
                  {formatKgs(zone.price)}
                </span>
                <span className="text-[10px] text-[#E5E2DC]/55 tabular-nums whitespace-nowrap hidden min-[390px]:inline">
                  {freeCount} {UI_TEXT.seating.availableCountLabel[lang]}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Status key + quick-select + zoom toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#E5E2DC]/75 px-0.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full bg-[#334155] border border-[#475569] inline-flex items-center justify-center text-[8px] text-[#94A3B8] font-bold leading-none"
              aria-hidden="true"
            >
              ×
            </span>
            {UI_TEXT.seating.bookedLabel[lang]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full border border-[#F59E0B] border-dashed inline-block"
              style={{
                background:
                  'repeating-linear-gradient(45deg, rgba(245,158,11,0.55) 0px, rgba(245,158,11,0.55) 2px, rgba(11,15,47,0.85) 2px, rgba(11,15,47,0.85) 4px)',
              }}
              aria-hidden="true"
            />
            {UI_TEXT.seating.heldLabel[lang]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full bg-[#F59E0B] ring-2 ring-white inline-block"
              aria-hidden="true"
            />
            {UI_TEXT.seating.selectedLabel[lang]}
          </span>
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={() => setZoom((z) => clampZoom(z - ZOOM_STEP))}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out seating map"
            className="w-11 h-11 rounded-lg bg-[#0B0F2F]/85 border border-white/15 hover:border-[#FFC107]/50 disabled:opacity-35 text-[#F8F6F0] flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset seating map zoom"
            className="px-2.5 min-h-[44px] min-w-[44px] rounded-lg bg-[#0B0F2F]/85 border border-white/15 hover:border-[#FFC107]/50 text-xs font-bold tabular-nums text-[#E5E2DC] cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => clampZoom(z + ZOOM_STEP))}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in seating map"
            className="w-11 h-11 rounded-lg bg-[#0B0F2F]/85 border border-white/15 hover:border-[#FFC107]/50 disabled:opacity-35 text-[#F8F6F0] flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Contextual quick-select row */}
      {activeZone && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <button
            type="button"
            disabled={!canQuickAddActiveZone}
            onClick={() => onQuickAddFromZone(activeZone)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold min-h-[44px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: ZONE_CONFIG[activeZone].surfaceTint,
              border: `1px solid ${ZONE_CONFIG[activeZone].borderTint}`,
              color: ZONE_CONFIG[activeZone].hoverColor,
            }}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>
              {UI_TEXT.seating.quickPickBtn[lang]} ({ZONE_CONFIG[activeZone].name[lang]})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveZone(null)}
            className="text-xs text-[#E5E2DC]/75 hover:text-white underline min-h-[44px] px-2 cursor-pointer"
          >
            {UI_TEXT.seating.showAllZones[lang]}
          </button>
        </div>
      )}

      {/* Circular / Oval Interactive SVG Arena Map with Pinch/Zoom & Pan */}
      <div className="relative rounded-2xl bg-[radial-gradient(ellipse_75%_65%_at_50%_50%,rgba(88,28,135,0.38),rgba(11,15,47,0.96)_72%)] border border-white/12 p-2 sm:p-3 overflow-hidden">
        <div
          className="overflow-auto touch-pan-x touch-pan-y rounded-xl no-scrollbar"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            style={{
              width: `${Math.round(zoom * 100)}%`,
              minWidth: '100%',
              transition: 'width 160ms ease-out',
            }}
          >
            <svg
              viewBox={`0 0 ${arena.viewBoxWidth} ${arena.viewBoxHeight}`}
              className="w-full h-auto block select-none"
              role="group"
              aria-label={arena.name[lang]}
            >
              <defs>
                <radialGradient id={`ring-grad-${arena.id}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2E1065" stopOpacity="0.95" />
                  <stop offset="70%" stopColor="#141944" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#0B0F2F" stopOpacity="1" />
                </radialGradient>
                <pattern
                  id="seat-held-hatch"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <rect width="6" height="6" fill="#291E0B" />
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#F59E0B" strokeWidth="2.6" strokeOpacity="0.72" />
                </pattern>
                <filter id="seat-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="0" stdDeviation="2.6" floodColor="#FFFFFF" floodOpacity="0.7" />
                </filter>
              </defs>

              <text
                x={cx}
                y={20}
                textAnchor="middle"
                fill="rgba(255, 202, 40, 0.72)"
                fontSize="11"
                fontWeight="600"
                letterSpacing="0.06em"
              >
                {arena.entranceLabel[lang]}
              </text>

              {arena.rows.map((r) => (
                <g key={`guide-${r.row}`}>
                  <ellipse
                    cx={cx}
                    cy={cy}
                    rx={r.rx}
                    ry={r.ry}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeDasharray="3 4"
                    strokeWidth="1"
                  />
                  <text
                    x={cx - r.rx - 14}
                    y={cy + 4}
                    textAnchor="middle"
                    fill="rgba(229,226,220,0.45)"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {r.row}
                  </text>
                  <text
                    x={cx + r.rx + 14}
                    y={cy + 4}
                    textAnchor="middle"
                    fill="rgba(229,226,220,0.45)"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {r.row}
                  </text>
                </g>
              ))}

              <ellipse
                cx={cx}
                cy={cy}
                rx={arena.ringRx}
                ry={arena.ringRy}
                fill={`url(#ring-grad-${arena.id})`}
                stroke="#FFC107"
                strokeWidth="2.2"
              />
              <ellipse
                cx={cx}
                cy={cy}
                rx={arena.ringRx - 8}
                ry={arena.ringRy - 7}
                fill="none"
                stroke="rgba(255, 202, 40, 0.35)"
                strokeWidth="1"
                strokeDasharray="4 3"
              />
              <text
                x={cx}
                y={cy - 2}
                textAnchor="middle"
                fill="#FFCA28"
                fontSize="16"
                fontWeight="700"
                letterSpacing="0.12em"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {UI_TEXT.seating.ringLabel[lang]}
              </text>
              <text
                x={cx}
                y={cy + 14}
                textAnchor="middle"
                fill="rgba(248, 246, 240, 0.65)"
                fontSize="10"
                fontWeight="500"
              >
                {UI_TEXT.seating.ringSubLabel[lang]}
              </text>

              {seats.map((seat) => {
                const zone = ZONE_CONFIG[seat.zoneId];
                const status = getSeatStatus(seat);
                const isSelected = status === 'selected';
                const isHeld = status === 'held';
                const isBooked = status === 'booked';
                const isLocked = isBooked || isHeld;
                const isHovered = hoveredSeatId === seat.id;
                const isDimmed =
                  activeZone !== null && seat.zoneId !== activeZone && !isSelected;

                const fillColor = isBooked
                  ? '#334155'
                  : isHeld
                    ? 'url(#seat-held-hatch)'
                    : isHovered && !isSelected
                      ? zone.hoverColor
                      : zone.color;

                const textColor = isHeld
                  ? '#FDE68A'
                  : seat.zoneId === 'vip' || seat.zoneId === 'side'
                    ? '#0B0F2F'
                    : '#FFFFFF';

                const statusLabel = isBooked
                  ? UI_TEXT.seating.bookedLabel[lang]
                  : isHeld
                    ? UI_TEXT.seating.heldLabel[lang]
                    : isSelected
                      ? UI_TEXT.seating.selectedLabel[lang]
                      : UI_TEXT.seating.availableCountLabel[lang];

                const ariaLabel = `${seat.label}, ${zone.name[lang]}, ${formatKgs(zone.price)}, ${statusLabel}`;

                return (
                  <g
                    key={seat.id}
                    role="button"
                    tabIndex={isLocked ? -1 : 0}
                    aria-label={ariaLabel}
                    aria-pressed={isLocked ? undefined : isSelected}
                    aria-disabled={isLocked || (!isSelected && atMax)}
                    opacity={isDimmed ? 0.28 : 1}
                    filter={isSelected ? 'url(#seat-glow)' : undefined}
                    className={
                      isLocked
                        ? 'cursor-not-allowed'
                        : 'cursor-pointer focus:outline-none'
                    }
                    style={{ transition: 'opacity 160ms ease' }}
                    onMouseEnter={() => setHoveredSeatId(seat.id)}
                    onMouseLeave={() => setHoveredSeatId((prev) => (prev === seat.id ? null : prev))}
                    onFocus={() => setHoveredSeatId(seat.id)}
                    onBlur={() => setHoveredSeatId((prev) => (prev === seat.id ? null : prev))}
                    onClick={() => {
                      if (isLocked) return;
                      if (!isSelected && atMax) return;
                      onToggleSeat(seat.id);
                    }}
                    onKeyDown={(e) => {
                      if (isLocked) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!isSelected && atMax) return;
                        onToggleSeat(seat.id);
                      }
                    }}
                  >
                    <title>{ariaLabel}</title>
                    {/* Generous invisible hit target for easy touch selection */}
                    <circle cx={seat.x} cy={seat.y} r={seat.radius + 5} fill="transparent" />
                    <circle
                      cx={seat.x}
                      cy={seat.y}
                      r={
                        isSelected
                          ? seat.radius + 1.5
                          : isHovered && !isLocked
                            ? seat.radius + 1
                            : seat.radius
                      }
                      fill={fillColor}
                      stroke={
                        isSelected
                          ? '#FFFFFF'
                          : isHeld
                            ? '#F59E0B'
                            : isBooked
                              ? '#475569'
                              : 'rgba(11, 15, 47, 0.7)'
                      }
                      strokeWidth={isSelected ? 2.6 : isHeld ? 1.6 : 1.2}
                      strokeDasharray={isHeld ? '3 2' : undefined}
                    />
                    {isBooked ? (
                      <path
                        d={`M ${seat.x - 3} ${seat.y - 3} L ${seat.x + 3} ${seat.y + 3} M ${seat.x + 3} ${seat.y - 3} L ${seat.x - 3} ${seat.y + 3}`}
                        stroke="#64748B"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                    ) : (
                      <text
                        x={seat.x}
                        y={seat.y + 3.2}
                        textAnchor="middle"
                        fill={textColor}
                        fontSize={seat.number >= 10 ? '7.5' : '8.5'}
                        fontWeight="700"
                        className="pointer-events-none tabular-nums"
                      >
                        {seat.number}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Live seat hover readout */}
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-2 text-xs min-h-[20px]">
          {hoveredSeat && hoveredStatus ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#F8F6F0]">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor:
                    hoveredStatus === 'booked'
                      ? '#475569'
                      : hoveredStatus === 'held'
                        ? '#F59E0B'
                        : ZONE_CONFIG[hoveredSeat.zoneId].color,
                }}
                aria-hidden="true"
              />
              <span className="font-bold tabular-nums">{hoveredSeat.label}</span>
              <span className="text-[#E5E2DC]/60">·</span>
              <span>{ZONE_CONFIG[hoveredSeat.zoneId].name[lang]}</span>
              <span className="text-[#E5E2DC]/60">·</span>
              {hoveredStatus === 'booked' ? (
                <span className="text-[#94A3B8] font-medium">
                  {UI_TEXT.seating.bookedLabel[lang]}
                </span>
              ) : hoveredStatus === 'held' ? (
                <span className="text-[#FBBF24] font-medium">
                  {UI_TEXT.seating.heldLabel[lang]}
                </span>
              ) : (
                <span
                  className="font-bold tabular-nums"
                  style={{ color: ZONE_CONFIG[hoveredSeat.zoneId].hoverColor }}
                >
                  {formatKgs(ZONE_CONFIG[hoveredSeat.zoneId].price)}
                </span>
              )}
            </div>
          ) : (
            <span className="text-[#E5E2DC]/55">{UI_TEXT.seating.hintTap[lang]}</span>
          )}

          {atMax && (
            <span className="text-[#FBBF24] font-semibold shrink-0">
              {UI_TEXT.seating.maxReached[lang]}
            </span>
          )}
        </div>
      </div>

      {/* Selected Seats Chip Strip */}
      <div
        className={`rounded-xl border px-3.5 py-3 transition-colors ${
          error
            ? 'bg-red-500/10 border-red-400/70'
            : 'bg-[#0B0F2F]/70 border-white/12'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-bold text-[#F8F6F0]">
            {UI_TEXT.modal.selectedSeatsLabel[lang]}
            {selectedSeats.length > 0 && (
              <span className="text-[#FFCA28] ml-1.5 tabular-nums">
                ({selectedSeats.length}{' '}
                {selectedSeats.length === 1
                  ? UI_TEXT.seating.seatSingular[lang]
                  : UI_TEXT.seating.seatWord[lang]}
                )
              </span>
            )}
          </span>
          {selectedSeats.length > 0 && (
            <button
              type="button"
              onClick={onClearSeats}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5E2DC]/75 hover:text-[#FFCA28] min-h-[44px] px-2 -mr-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{UI_TEXT.seating.clearAllBtn[lang]}</span>
            </button>
          )}
        </div>

        {selectedSeats.length === 0 ? (
          <p className={`text-xs ${error ? 'text-red-300 font-medium' : 'text-[#E5E2DC]/60'}`}>
            {error || UI_TEXT.seating.noneSelected[lang]}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedSeats.map((seat) => {
              const zone = ZONE_CONFIG[seat.zoneId];
              return (
                <button
                  key={seat.id}
                  type="button"
                  onClick={() => onToggleSeat(seat.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-[#F8F6F0] min-h-[44px] transition-colors cursor-pointer hover:brightness-110"
                  style={{
                    backgroundColor: zone.surfaceTint,
                    border: `1px solid ${zone.borderTint}`,
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: zone.color }}
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">{seat.label}</span>
                  <span className="text-[#E5E2DC]/70 tabular-nums font-medium">
                    {zone.price}
                  </span>
                  <X className="w-3.5 h-3.5 text-[#E5E2DC]/70" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
