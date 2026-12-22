import { THEMES, esc, truncate, svgShell, renderPixelText, renderIcon } from './svg.mjs';

// Deterministic PRNG for decorative pixel avatar & fallback contribution grid
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Symmetric retro pixel avatar emblem (12x12 mirrored) in amber-orange tones
function renderPixelAvatar(x, y, size, seed, t) {
  const grid = 12;
  const cell = size / grid;
  const rand = mulberry32(seed);
  const rects = [];
  rects.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="12" fill="${t.surfaceAlt}" stroke="${t.borderStrong}" stroke-width="1.2"/>`);

  const pad = cell * 1.1;
  const innerSize = size - pad * 2;
  const p = innerSize / 10;

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 5; c++) {
      const distFromCenter = Math.hypot(c - 4.5, r - 4.5);
      const prob = distFromCenter < 3.2 ? 0.72 : 0.34;
      if (rand() < prob) {
        const tone = r < 3 ? t.scale[4] : r < 6 ? t.scale[3] : t.scale[2];
        const px1 = x + pad + c * p;
        const px2 = x + pad + (9 - c) * p;
        const py = y + pad + r * p;
        rects.push(`<rect x="${px1.toFixed(1)}" y="${py.toFixed(1)}" width="${(p - 0.6).toFixed(1)}" height="${(p - 0.6).toFixed(1)}" rx="1.2" fill="${tone}"/>`);
        rects.push(`<rect x="${px2.toFixed(1)}" y="${py.toFixed(1)}" width="${(p - 0.6).toFixed(1)}" height="${(p - 0.6).toFixed(1)}" rx="1.2" fill="${tone}"/>`);
      }
    }
  }
  return rects.join('');
}

export function renderHeader(config, theme) {
  const t = THEMES[theme];
  const width = 900;
  const height = 212;
  const pixelBanner = renderPixelText(config.bannerText || config.displayName, 206, 68, 6.2, 2.1, 'url(#amberSweep)');
  const avatar = renderPixelAvatar(34, 34, 144, hashString(config.username), t);

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="4" rx="2" fill="url(#amberSweep)" opacity="0.9"/>
    ${avatar}
    <g>
      <text x="206" y="48" font-size="13.5" font-weight="600" fill="${t.accent}">&gt;_ @${esc(config.username)}<tspan class="blink" fill="${t.shine}">_</tspan></text>
      <text x="${width - 34}" y="48" text-anchor="end" font-size="11.5" font-weight="600" fill="${t.badgeInk}">OPEN TO WORK</text>
    </g>
    <g>${pixelBanner}</g>
    <text x="206" y="138" font-size="17" font-weight="700" fill="${t.ink}">${esc(config.role)}</text>
    <text x="206" y="160" font-size="12.5" fill="${t.muted}">${esc(truncate(config.bio, 72))}</text>
    <g transform="translate(0, 2)">
      ${renderIcon('pin', 214, 182, 14, t.accentWarm)}
      <text x="226" y="186" font-size="12" fill="${t.subtle}">${esc(config.location)}</text>
      <text x="340" y="186" font-size="12" fill="${t.borderStrong}">|</text>
      <text x="358" y="186" font-size="12" fill="${t.accent}">${esc(config.portfolioUrl.replace(/^https?:\/\//, ''))}</text>
    </g>
  `;

  return svgShell({ width, height, title: `${config.displayName} Header`, theme, body });
}

export function renderCommits(data, theme) {
  const t = THEMES[theme];
  const width = 900;
  const commits = (data.commits || []).slice(0, 5);
  const rowH = 38;
  const height = 74 + Math.max(commits.length, 1) * rowH + 14;

  const lines = commits.map((c, idx) => {
    const y = 78 + idx * rowH;
    const isFirst = idx === 0;
    const nodeColor = isFirst ? t.scale[4] : t.scale[3];
    const connector =
      idx < commits.length - 1
        ? `<line x1="42" y1="${y + 8}" x2="42" y2="${y + rowH - 8}" stroke="${t.borderStrong}" stroke-width="1.6"/>`
        : '';
    return `
      ${connector}
      <circle cx="42" cy="${y}" r="${isFirst ? 5.2 : 4}" fill="${nodeColor}" ${isFirst ? 'class="pulse"' : ''}/>
      <text x="60" y="${y + 4}" font-size="12" font-weight="700" fill="${t.accent}">${esc(c.sha)}</text>
      <rect x="122" y="${y - 10}" width="${Math.min(180, Math.max(76, (c.repo.length + c.branch.length + 3) * 7.2))}" height="18" rx="4" fill="${t.badgeBg}" stroke="${t.border}" stroke-width="1"/>
      <text x="130" y="${y + 3}" font-size="10.8" fill="${t.badgeInk}">${esc(truncate(`${c.repo}/${c.branch}`, 22))}</text>
      <text x="316" y="${y + 4}" font-size="12.2" fill="${t.ink}">${esc(truncate(c.message, 52))}</text>
      <text x="${width - 30}" y="${y + 4}" text-anchor="end" font-size="10.6" fill="${t.subtle}">${esc(c.date)}</text>
    `;
  });

  const body = `
    <text x="30" y="34" font-size="12" font-weight="700" fill="${t.accent}">01 // ACTIVITY</text>
    <text x="158" y="34" font-size="12" fill="${t.muted}">$ git log --all --graph -n ${commits.length}</text>
    <line x1="30" y1="48" x2="${width - 30}" y2="48" stroke="${t.border}" stroke-width="1"/>
    ${lines.join('')}
  `;

  return svgShell({ width, height, title: 'Recent Commits', theme, body });
}

export function renderStack(config, theme) {
  const t = THEMES[theme];
  const width = 900;
  const height = 148;
  const items = (config.stack || []).slice(0, 6);
  const gap = 14;
  const padX = 30;
  const cardW = (width - padX * 2 - gap * (items.length - 1)) / items.length;

  const tiles = items.map((item, idx) => {
    const x = padX + idx * (cardW + gap);
    return `
      <rect x="${x.toFixed(1)}" y="60" width="${cardW.toFixed(1)}" height="66" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
      ${renderIcon(item.icon, x + cardW / 2, 86, 26, idx % 2 === 0 ? t.accent : t.accentWarm)}
      <text x="${(x + cardW / 2).toFixed(1)}" y="114" text-anchor="middle" font-size="11.2" font-weight="600" fill="${t.ink}">${esc(item.name)}</text>
    `;
  });

  const body = `
    <text x="30" y="34" font-size="12" font-weight="700" fill="${t.accent}">02 // STACK</text>
    <text x="134" y="34" font-size="12" fill="${t.muted}">Core technologies &amp; tooling</text>
    <line x1="30" y1="46" x2="${width - 30}" y2="46" stroke="${t.border}" stroke-width="1"/>
    ${tiles.join('')}
  `;

  return svgShell({ width, height, title: 'Tech Stack', theme, body });
}

export function renderStats(data, theme) {
  const t = THEMES[theme];
  const width = 442;
  const height = 224;
  const stats = [
    { label: 'Commits', value: data.stats.commits, max: 300 },
    { label: 'PRs', value: data.stats.prs, max: 50 },
    { label: 'Issues', value: data.stats.issues, max: 30 },
    { label: 'Stars', value: data.stats.stars, max: 50 },
    { label: 'Repos', value: data.stats.repos, max: 40 },
  ];

  const rows = stats.map((s, idx) => {
    const y = 76 + idx * 28;
    const filled = Math.max(1, Math.min(10, Math.round((Math.log10(s.value + 1) / Math.log10(s.max + 1)) * 10)));
    const blocks = [];
    for (let b = 0; b < 10; b++) {
      const bx = 132 + b * 22;
      const color = b < filled ? (b >= 7 ? t.scale[4] : b >= 4 ? t.scale[3] : t.scale[2]) : t.scale[0];
      blocks.push(`<rect x="${bx}" y="${y - 10}" width="16" height="12" rx="2.5" fill="${color}"/>`);
    }
    return `
      <text x="28" y="${y}" font-size="12" fill="${t.muted}">${esc(s.label)}</text>
      ${blocks.join('')}
      <text x="${width - 28}" y="${y}" text-anchor="end" font-size="12.5" font-weight="700" fill="${t.ink}">${s.value}</text>
    `;
  });

  const body = `
    <text x="28" y="34" font-size="12" font-weight="700" fill="${t.accent}">03 // STATS</text>
    <text x="${width - 28}" y="34" text-anchor="end" font-size="10.8" fill="${t.subtle}">log-scale</text>
    <line x1="28" y1="48" x2="${width - 28}" y2="48" stroke="${t.border}" stroke-width="1"/>
    ${rows.join('')}
  `;

  return svgShell({ width, height, title: 'GitHub Stats', theme, body });
}

export function renderLanguages(data, theme) {
  const t = THEMES[theme];
  const width = 442;
  const height = 224;
  const langs = (data.languages || []).slice(0, 6);
  const palette = [t.scale[4], t.scale[3], t.accentWarm, t.scale[2], t.scale[1], t.subtle];

  // Build 100-cell waffle grid (10x10)
  const cells = [];
  let cursor = 0;
  langs.forEach((l, idx) => {
    const count = Math.round(l.percent);
    for (let i = 0; i < count && cursor < 100; i++, cursor++) {
      cells.push(palette[idx % palette.length]);
    }
  });
  while (cells.length < 100) cells.push(t.scale[0]);

  const waffle = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const idx = r * 10 + c;
      waffle.push(
        `<rect x="${28 + c * 14}" y="${66 + r * 14}" width="11" height="11" rx="2" fill="${cells[idx]}"/>`
      );
    }
  }

  const legend = langs.map((l, idx) => {
    const y = 78 + idx * 23;
    return `
      <rect x="192" y="${y - 9}" width="10" height="10" rx="2" fill="${palette[idx % palette.length]}"/>
      <text x="210" y="${y}" font-size="12" fill="${t.ink}">${esc(truncate(l.name, 14))}</text>
      <text x="${width - 28}" y="${y}" text-anchor="end" font-size="12" font-weight="700" fill="${t.accent}">${l.percent}%</text>
    `;
  });

  const body = `
    <text x="28" y="34" font-size="12" font-weight="700" fill="${t.accent}">04 // LANGUAGES</text>
    <text x="${width - 28}" y="34" text-anchor="end" font-size="10.8" fill="${t.subtle}">10x10 waffle</text>
    <line x1="28" y1="48" x2="${width - 28}" y2="48" stroke="${t.border}" stroke-width="1"/>
    ${waffle.join('')}
    ${legend.join('')}
  `;

  return svgShell({ width, height, title: 'Top Languages', theme, body });
}

export function renderStreak(data, theme) {
  const t = THEMES[theme];
  const width = 900;
  const height = 186;
  const numWeeks = 52;
  const cell = 10;
  const gap = 3;
  const gridX = 30;
  const gridY = 64;

  const provided = data.contributions?.weeks || [];
  const rand = mulberry32(hashString('N-Truong2000-streak'));
  const squares = [];

  for (let w = 0; w < numWeeks; w++) {
    for (let d = 0; d < 7; d++) {
      let level = 0;
      if (provided[w] && typeof provided[w][d] === 'number') {
        level = provided[w][d];
      } else {
        const r = rand();
        level = r > 0.88 ? 4 : r > 0.72 ? 3 : r > 0.54 ? 2 : r > 0.34 ? 1 : 0;
      }
      const x = gridX + w * (cell + gap);
      const y = gridY + d * (cell + gap);
      const isHighlight = level === 4 && w > 40;
      squares.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${t.scale[Math.min(4, Math.max(0, level))]}" ${isHighlight ? 'class="streak-cell"' : ''}/>`
      );
    }
  }

  const statX = 724;
  const total = data.contributions?.total ?? 0;
  const current = data.contributions?.currentStreak ?? 0;
  const longest = data.contributions?.longestStreak ?? 0;

  const legend = [0, 1, 2, 3, 4]
    .map((lvl, idx) => `<rect x="${60 + idx * 14}" y="162" width="10" height="10" rx="2" fill="${t.scale[lvl]}"/>`)
    .join('');

  const body = `
    <text x="30" y="34" font-size="12" font-weight="700" fill="${t.accent}">05 // CONTRIBUTIONS</text>
    <text x="206" y="34" font-size="12" fill="${t.muted}">52-week heatmap &amp; streak</text>
    <line x1="30" y1="48" x2="${width - 30}" y2="48" stroke="${t.border}" stroke-width="1"/>
    ${squares.join('')}
    <text x="30" y="171" font-size="10.2" fill="${t.subtle}">Less</text>
    ${legend}
    <text x="135" y="171" font-size="10.2" fill="${t.subtle}">More</text>
    <line x1="708" y1="62" x2="708" y2="168" stroke="${t.border}" stroke-width="1"/>
    <text x="${statX}" y="80" font-size="10.8" fill="${t.subtle}">Total (1y)</text>
    <text x="${statX}" y="100" font-size="19" font-weight="700" fill="${t.ink}">${total}</text>
    <text x="${statX}" y="124" font-size="10.8" fill="${t.subtle}">Current streak</text>
    <text x="${statX}" y="142" font-size="15" font-weight="700" fill="${t.accent}">${current}d</text>
    <text x="${statX}" y="164" font-size="10.8" fill="${t.subtle}">Longest: <tspan fill="${t.accentWarm}" font-weight="700">${longest}d</tspan></text>
  `;

  return svgShell({ width, height, title: 'Contribution Streak', theme, body });
}

export function renderProjectsHeading(theme) {
  const t = THEMES[theme];
  const width = 900;
  const height = 50;
  const body = `
    <text x="30" y="30" font-size="12.5" font-weight="700" fill="${t.accent}">06 // FEATURED PROJECTS</text>
    <text x="${width - 30}" y="30" text-anchor="end" font-size="11.2" fill="${t.subtle}">sample cards · edit profile/config.json</text>
  `;
  return svgShell({ width, height, title: 'Featured Projects', theme, radius: 12, body });
}

export function renderProjectCard(project, index, theme) {
  const t = THEMES[theme];
  const width = 442;
  const height = 166;
  const tags = (project.tech || []).slice(0, 4);
  let tagX = 24;
  const tagChips = tags
    .map((label) => {
      const w = Math.max(46, label.length * 7.4 + 18);
      const chip = `
        <rect x="${tagX}" y="122" width="${w}" height="22" rx="5" fill="${t.badgeBg}" stroke="${t.border}" stroke-width="1"/>
        <text x="${tagX + w / 2}" y="137" text-anchor="middle" font-size="10.6" font-weight="600" fill="${t.badgeInk}">${esc(label)}</text>
      `;
      tagX += w + 8;
      return chip;
    })
    .join('');

  const summary = truncate(project.summary, 96);
  const line1 = summary.length > 48 ? summary.slice(0, summary.lastIndexOf(' ', 48)) : summary;
  const line2 = summary.length > 48 ? summary.slice(line1.length).trim() : '';

  const body = `
    <text x="24" y="32" font-size="10.5" font-weight="700" fill="${t.accent}">0${index + 1} · ${esc(project.tag)}</text>
    <text x="24" y="60" font-size="19" font-weight="700" fill="${t.ink}">${esc(project.title)}</text>
    <text x="24" y="84" font-size="12" fill="${t.muted}">${esc(line1)}</text>
    ${line2 ? `<text x="24" y="102" font-size="12" fill="${t.muted}">${esc(line2)}</text>` : ''}
    ${tagChips}
  `;

  return svgShell({ width, height, title: project.title, theme, borderClip: 'top', body });
}

export function renderProjectAction(label, side, theme) {
  const t = THEMES[theme];
  const width = 221;
  const height = 42;
  const isLeft = side === 'left';
  const body = `
    <text x="${width / 2 - 8}" y="25" text-anchor="middle" font-size="12" font-weight="700" fill="${isLeft ? t.accent : t.ink}">${esc(label)}</text>
    ${renderIcon(isLeft ? 'code' : 'arrow', width / 2 + 30, 21, 14, isLeft ? t.accent : t.accentWarm)}
  `;
  return svgShell({
    width,
    height,
    title: label,
    theme,
    borderClip: isLeft ? 'bottom-left' : 'bottom-right',
    body,
  });
}

export function renderSocialLink(link, theme) {
  const t = THEMES[theme];
  const width = 212;
  const height = 56;
  const body = `
    ${renderIcon(link.icon, 36, 28, 22, t.accent)}
    <text x="60" y="32" font-size="13" font-weight="700" fill="${t.ink}">${esc(link.label)}</text>
    ${renderIcon('arrow', width - 26, 28, 14, t.subtle)}
  `;
  return svgShell({ width, height, title: link.label, theme, radius: 12, body });
}

export function renderFooter(config, theme) {
  const t = THEMES[theme];
  const width = 900;
  const height = 64;
  const squares = [];
  for (let i = 0; i < 20; i++) {
    const color = i < 16 ? t.scale[Math.min(4, 2 + Math.floor(i / 6))] : t.scale[0];
    squares.push(`<rect x="${306 + i * 13}" y="26" width="9" height="11" rx="2" fill="${color}"/>`);
  }
  const body = `
    <text x="30" y="36" font-size="12.2" fill="${t.muted}"><tspan fill="${t.accent}" font-weight="700">$</tspan> git push origin main</text>
    ${squares.join('')}
    <text x="${width - 30}" y="36" text-anchor="end" font-size="12" font-weight="600" fill="${t.accentWarm}">Everything up-to-date ✓</text>
  `;
  return svgShell({ width, height, title: `${config.username} Footer`, theme, radius: 12, body });
}
