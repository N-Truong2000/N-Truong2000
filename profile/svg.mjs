export const THEMES = {
  dark: {
    name: 'dark',
    bg: '#18130E',
    surface: '#211A12',
    surfaceAlt: '#292016',
    border: '#46331D',
    borderStrong: '#7A4E1A',
    ink: '#FFF9F0',
    muted: '#C8B296',
    subtle: '#967C5E',
    accent: '#F59E0B',
    accentWarm: '#FB923C',
    shine: '#FEF08A',
    scale: ['#2A2016', '#5E3A13', '#A85F12', '#F59E0B', '#FCD34D'],
    badgeBg: '#2E2112',
    badgeInk: '#FCD34D',
  },
  light: {
    name: 'light',
    bg: '#FFFDF9',
    surface: '#FFF7EA',
    surfaceAlt: '#FDF1DC',
    border: '#EAD6B5',
    borderStrong: '#E2B471',
    ink: '#261A0E',
    muted: '#7A6348',
    subtle: '#9C8364',
    accent: '#D97706',
    accentWarm: '#EA580C',
    shine: '#FDE68A',
    scale: ['#F5ECE0', '#FDE0B2', '#FBBF24', '#EA580C', '#9A3412'],
    badgeBg: '#FEF0D4',
    badgeInk: '#B45309',
  },
};

export const FONT_STACK =
  "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncate(text, maxLen) {
  const s = String(text ?? '');
  if (s.length <= maxLen) return s;
  return s.slice(0, Math.max(0, maxLen - 1)).trimEnd() + '…';
}

export function svgShell({ width, height, title, theme, radius = 14, borderClip = 'all', extraDefs = '', extraStyle = '', body }) {
  const t = THEMES[theme];
  let clip = '';
  let borderPath = '';
  if (borderClip === 'top') {
    borderPath = `<path d="M0.5 ${height}V${radius}A${radius - 0.5} ${radius - 0.5} 0 0 1 ${radius} 0.5H${width - radius}A${radius - 0.5} ${radius - 0.5} 0 0 1 ${width - 0.5} ${radius}V${height}Z" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>`;
  } else if (borderClip === 'bottom-left') {
    borderPath = `<path d="M0.5 0H${width - 0.5}V${height - 0.5}H${radius}A${radius - 0.5} ${radius - 0.5} 0 0 1 0.5 ${height - radius}Z" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`;
  } else if (borderClip === 'bottom-right') {
    borderPath = `<path d="M0.5 0H${width - 0.5}V${height - radius}A${radius - 0.5} ${radius - 0.5} 0 0 1 ${width - radius} ${height - 0.5}H0.5Z" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>`;
  } else {
    borderPath = `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <defs>
    <linearGradient id="amberSweep" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="50%" stop-color="${t.shine}"/>
      <stop offset="100%" stop-color="${t.accentWarm}"/>
    </linearGradient>
    ${extraDefs}
  </defs>
  <style>
    text { font-family: ${FONT_STACK}; }
    @keyframes pulse {
      0%, 100% { opacity: 0.72; }
      50% { opacity: 1; }
    }
    @keyframes streakFlash {
      0%, 82%, 100% { filter: brightness(1); }
      90% { filter: brightness(1.38); }
    }
    @keyframes sweep {
      0% { transform: translateX(-120%); }
      100% { transform: translateX(220%); }
    }
    @keyframes blink {
      0%, 48% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .pulse { animation: pulse 3.2s ease-in-out infinite; }
    .blink { animation: blink 1.1s steps(1) infinite; }
    .streak-cell { animation: streakFlash 4.8s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      .pulse, .blink, .streak-cell, .sweep { animation: none !important; }
    }
    ${extraStyle}
  </style>
  ${clip}
  ${borderPath}
  ${body}
</svg>
`;
}

// 5x5 pixel bitmap font for retro dot-matrix banner text
const PIXEL_FONT = {
  A: ['01110', '10001', '11111', '10001', '10001'],
  B: ['11110', '10001', '11110', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  F: ['11111', '10000', '11110', '10000', '10000'],
  G: ['01111', '10000', '10111', '10001', '01110'],
  H: ['10001', '10001', '11111', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '11100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '11110', '10000', '10000'],
  Q: ['01110', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '11110', '10010', '10001'],
  S: ['01111', '10000', '01110', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10101', '11011', '10001'],
  X: ['10001', '01010', '00100', '01010', '10001'],
  Y: ['10001', '01010', '00100', '00100', '00100'],
  Z: ['11111', '00010', '00100', '01000', '11111'],
  '0': ['01110', '10011', '10101', '11001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00110', '01000', '11111'],
  '3': ['11110', '00001', '01110', '00001', '11110'],
  '4': ['00010', '00110', '01010', '11111', '00010'],
  '5': ['11111', '10000', '11110', '00001', '11110'],
  '6': ['01110', '10000', '11110', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000'],
  '8': ['01110', '10001', '01110', '10001', '01110'],
  '9': ['01110', '10001', '01111', '00001', '01110'],
  ' ': ['00', '00', '00', '00', '00'],
  '.': ['0', '0', '0', '0', '1'],
  '-': ['000', '000', '111', '000', '000'],
};

export function renderPixelText(text, x, y, pixelSize, gap, fill) {
  const upper = String(text ?? '').toUpperCase();
  const cells = [];
  let cursorX = x;
  for (const ch of upper) {
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
    const cols = glyph[0].length;
    for (let row = 0; row < glyph.length; row++) {
      for (let col = 0; col < cols; col++) {
        if (glyph[row][col] === '1') {
          const cx = cursorX + col * (pixelSize + gap);
          const cy = y + row * (pixelSize + gap);
          cells.push(
            `<rect x="${cx}" y="${cy}" width="${pixelSize}" height="${pixelSize}" rx="1.2" fill="${fill}"/>`
          );
        }
      }
    }
    cursorX += cols * (pixelSize + gap) + pixelSize + gap;
  }
  return cells.join('');
}

export function renderIcon(name, cx, cy, size, color) {
  const half = size / 2;
  const x = cx - half;
  const y = cy - half;
  const map = {
    csharp: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <path d="M12 2L3.5 7v10L12 22l8.5-5V7L12 2z" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
      <text x="12" y="15.2" text-anchor="middle" font-size="8.6" font-weight="700" fill="${color}">C#</text>
    </g>`,
    dotnet: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <rect x="2" y="4" width="20" height="16" rx="4" fill="none" stroke="${color}" stroke-width="1.8"/>
      <text x="12" y="14.8" text-anchor="middle" font-size="6.4" font-weight="700" fill="${color}">.NET</text>
    </g>`,
    sql: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <ellipse cx="12" cy="6.2" rx="7.5" ry="2.8" fill="none" stroke="${color}" stroke-width="1.8"/>
      <path d="M4.5 6.2v5.6c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V6.2" fill="none" stroke="${color}" stroke-width="1.8"/>
      <path d="M4.5 11.8v5.6c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-5.6" fill="none" stroke="${color}" stroke-width="1.8"/>
    </g>`,
    redis: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <path d="M12 4L3.5 8.5 12 13l8.5-4.5L12 4z" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M3.5 12.5L12 17l8.5-4.5" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M3.5 16L12 20.5 20.5 16" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,
    docker: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <rect x="4" y="10" width="3.5" height="3" fill="${color}"/>
      <rect x="8.3" y="10" width="3.5" height="3" fill="${color}"/>
      <rect x="12.6" y="10" width="3.5" height="3" fill="${color}"/>
      <rect x="8.3" y="6.2" width="3.5" height="3" fill="${color}"/>
      <path d="M2.5 14h16.5c1.5 0 2.5-.8 2.8-1.9-.9-.5-2-.4-2.8.1-1.2 4.5-4.7 6.8-10.2 6.8-3.8 0-6.2-1.8-6.3-5z" fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="round"/>
    </g>`,
    git: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <circle cx="6.5" cy="6.5" r="2.2" fill="none" stroke="${color}" stroke-width="1.8"/>
      <circle cx="6.5" cy="17.5" r="2.2" fill="none" stroke="${color}" stroke-width="1.8"/>
      <circle cx="17.5" cy="12" r="2.2" fill="none" stroke="${color}" stroke-width="1.8"/>
      <path d="M6.5 8.7v6.6M8.7 12h6.6" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
    </g>`,
    github: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.47.09.64-.2.64-.45v-1.7c-2.62.57-3.17-1.12-3.17-1.12-.43-1.08-1.04-1.37-1.04-1.37-.85-.58.06-.57.06-.57.94.07 1.44.97 1.44.97.84 1.43 2.2 1.02 2.74.78.08-.6.33-1.02.6-1.25-2.09-.24-4.29-1.05-4.29-4.66 0-1.03.37-1.87.97-2.53-.1-.24-.42-1.2.09-2.5 0 0 .79-.25 2.6.97a9 9 0 0 1 4.74 0c1.8-1.22 2.6-.97 2.6-.97.51 1.3.19 2.26.09 2.5.6.66.97 1.5.97 2.53 0 3.62-2.2 4.42-4.3 4.65.34.29.64.86.64 1.74v2.58c0 .25.17.55.65.45A9.5 9.5 0 0 0 12 2.5z" fill="${color}"/>
    </g>`,
    linkedin: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <rect x="3" y="3" width="18" height="18" rx="3.5" fill="none" stroke="${color}" stroke-width="1.8"/>
      <circle cx="8" cy="8.5" r="1.2" fill="${color}"/>
      <path d="M8 11.2v5.3M12 16.5v-5.3M12 13c0-1.2 1-2 2.2-2s2 .8 2 2.1v3.4" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
    </g>`,
    mail: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="${color}" stroke-width="1.8"/>
      <path d="M3.5 6.5l8.5 6.2 8.5-6.2" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
    </g>`,
    globe: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <circle cx="12" cy="12" r="8.5" fill="none" stroke="${color}" stroke-width="1.8"/>
      <ellipse cx="12" cy="12" rx="3.8" ry="8.5" fill="none" stroke="${color}" stroke-width="1.6"/>
      <path d="M3.5 12h17" stroke="${color}" stroke-width="1.6"/>
    </g>`,
    code: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <path d="M8.5 8l-4 4 4 4M15.5 8l4 4-4 4M13.5 6l-3 12" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,
    arrow: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,
    pin: `<g transform="translate(${x} ${y}) scale(${size / 24})">
      <path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" fill="none" stroke="${color}" stroke-width="1.8"/>
      <circle cx="12" cy="10.5" r="2.2" fill="${color}"/>
    </g>`,
  };
  return map[name] || map.code;
}
