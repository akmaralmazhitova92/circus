import { useMemo } from 'react';

interface TicketQrCodeProps {
  value: string;
  size?: number;
  className?: string;
}

const GRID = 21;

function hashChar(str: string, i: number): number {
  let h = 2166136261 ^ i;
  for (let c = 0; c < str.length; c++) {
    h ^= str.charCodeAt(c);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function isFinderModule(r: number, c: number): boolean | null {
  const checkBox = (or: number, oc: number): boolean | null => {
    const dr = r - or;
    const dc = c - oc;
    if (dr < -1 || dr > 7 || dc < -1 || dc > 7) return null;
    if (dr === -1 || dr === 7 || dc === -1 || dc === 7) return false;
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
    return false;
  };
  return (
    checkBox(0, 0) ??
    checkBox(0, GRID - 7) ??
    checkBox(GRID - 7, 0)
  );
}

export function TicketQrCode({ value, size = 148, className = '' }: TicketQrCodeProps) {
  const cells = useMemo(() => {
    const rects: Array<{ x: number; y: number }> = [];
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const finder = isFinderModule(r, c);
        const filled =
          finder !== null
            ? finder
            : r === 6 || c === 6
              ? (r + c) % 2 === 0
              : hashChar(value, r * GRID + c) % 100 < 52;
        if (filled) {
          rects.push({ x: c, y: r });
        }
      }
    }
    return rects;
  }, [value]);

  return (
    <div
      className={`inline-flex items-center justify-center bg-white p-2.5 rounded-xl shadow-inner ${className}`}
      role="img"
      aria-label={`QR ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${GRID} ${GRID}`}
        shapeRendering="crispEdges"
      >
        <rect width={GRID} height={GRID} fill="#FFFFFF" />
        {cells.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x}
            y={cell.y}
            width={1}
            height={1}
            fill="#0B0F2F"
          />
        ))}
      </svg>
    </div>
  );
}

export function buildDemoTicketSvg(params: {
  brand: string;
  code: string;
  arenaName: string;
  sessionLabel: string;
  zonesText: string;
  seatsText: string;
  totalText: string;
  customerName: string;
  paymentLabel: string;
  demoNotice: string;
}): string {
  const escape = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const qrCells: string[] = [];
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const finder = isFinderModule(r, c);
      const filled =
        finder !== null
          ? finder
          : r === 6 || c === 6
            ? (r + c) % 2 === 0
            : hashChar(params.code, r * GRID + c) % 100 < 52;
      if (filled) {
        qrCells.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#0B0F2F" />`);
      }
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="760" height="360" viewBox="0 0 760 360">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B0F2F" />
      <stop offset="60%" stop-color="#1E134A" />
      <stop offset="100%" stop-color="#0B0F2F" />
    </linearGradient>
  </defs>
  <rect width="760" height="360" rx="22" fill="url(#bg)" stroke="#FFC107" stroke-width="3" />
  <line x1="520" y1="24" x2="520" y2="336" stroke="#FFC107" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="8 6" />
  <text x="40" y="54" fill="#FFC107" font-family="Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="2">DEMO E-TICKET</text>
  <text x="40" y="96" fill="#F8F6F0" font-family="Arial, sans-serif" font-size="34" font-weight="700">${escape(params.brand)}</text>
  <text x="40" y="138" fill="#E5E2DC" font-family="Arial, sans-serif" font-size="16">${escape(params.arenaName)}</text>
  <text x="40" y="168" fill="#FFCA28" font-family="Arial, sans-serif" font-size="18" font-weight="700">${escape(params.sessionLabel)}</text>
  <text x="40" y="212" fill="#E5E2DC" font-family="Arial, sans-serif" font-size="15">${escape(params.zonesText)}</text>
  <text x="40" y="242" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="20" font-weight="700">${escape(params.seatsText)}</text>
  <text x="40" y="280" fill="#E5E2DC" font-family="Arial, sans-serif" font-size="15">${escape(params.customerName)} · ${escape(params.paymentLabel)}</text>
  <text x="40" y="318" fill="#FFC107" font-family="Arial, sans-serif" font-size="26" font-weight="700">${escape(params.totalText)}</text>
  <rect x="556" y="48" width="168" height="168" rx="14" fill="#FFFFFF" />
  <g transform="translate(568, 60) scale(6.85)">${qrCells.join('')}</g>
  <text x="640" y="248" text-anchor="middle" fill="#FFCA28" font-family="Arial, sans-serif" font-size="20" font-weight="700">${escape(params.code)}</text>
  <text x="640" y="284" text-anchor="middle" fill="#E5E2DC" font-family="Arial, sans-serif" font-size="11">${escape(params.demoNotice)}</text>
</svg>`;
}
