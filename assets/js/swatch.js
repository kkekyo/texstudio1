/* Авторські SVG-зразки: товар намотаний на картонку з отвором для підвісу. */
(function () {
  let uid = 0;
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    return '#' + [r, g, b].map(v => clamp(v).toString(16).padStart(2, '0')).join('');
  }
  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }
  const line = (hex) => lum(hex) > 0.82 ? shade(hex, -0.28) : shade(hex, lum(hex) < 0.25 ? 0.35 : -0.32);

  function wraps(id, y0, y1, h, fill, extra) {
    let s = '';
    for (let y = y0; y < y1 - 2; y += h) {
      const hh = Math.min(h, y1 - y);
      s += `<rect x="0" y="${y}" width="160" height="${hh}" fill="${fill}"/>`;
      if (extra) s += extra(y, hh);
      s += `<line x1="0" x2="160" y1="${y + hh - 0.5}" y2="${y + hh - 0.5}" stroke="#000" stroke-opacity=".16"/>`;
    }
    // загини по краях картонки
    s += `<rect x="0" y="${y0}" width="9" height="${y1 - y0}" fill="#000" fill-opacity=".2"/><rect x="151" y="${y0}" width="9" height="${y1 - y0}" fill="#000" fill-opacity=".2"/>`;
    s += `<rect x="9" y="${y0}" width="142" height="${y1 - y0}" fill="url(#sh${id})"/>`;
    return s;
  }

  function tape(kind, c, id) {
    const d = line(c);
    switch (kind) {
      case 'elastic': {
        const pat = `<pattern id="rib${id}" width="3" height="4" patternUnits="userSpaceOnUse"><rect width="1.2" height="4" fill="${d}" fill-opacity=".35"/></pattern>`;
        return { defs: pat, body: wraps(id, 64, 178, 14, c, (y, h) => `<rect x="0" y="${y}" width="160" height="${h}" fill="url(#rib${id})"/>` + picot(y + h - 1, d)) };
      }
      case 'tunnel':
        return { defs: '', body: wraps(id, 64, 178, 16, c, (y, h) => `<line x1="0" x2="160" y1="${y + 3.5}" y2="${y + 3.5}" stroke="${d}" stroke-dasharray="3 2"/><line x1="0" x2="160" y1="${y + h - 4}" y2="${y + h - 4}" stroke="${d}" stroke-dasharray="3 2"/>`) };
      case 'lace':
      case 'remnant': {
        const pat = `<pattern id="lc${id}" width="24" height="20" patternUnits="userSpaceOnUse"><circle cx="12" cy="9" r="5" fill="none" stroke="${d}" stroke-width="1.3"/><circle cx="12" cy="9" r="1.6" fill="${d}"/><path d="M0 19 Q6 13 12 19 Q18 13 24 19" fill="none" stroke="${d}" stroke-width="1"/><circle cx="0" cy="0" r="2.2" fill="none" stroke="${d}"/><circle cx="24" cy="0" r="2.2" fill="none" stroke="${d}"/></pattern>`;
        let body = '';
        const ys = [64, 104, 144];
        ys.forEach((y, i) => {
          const h = 36;
          let sc = `M0 ${y + h - 6}`;
          for (let x = 0; x < 160; x += 10) sc += ` q5 9 10 0`;
          body += `<rect x="0" y="${y}" width="160" height="${h - 6}" fill="${c}" fill-opacity=".55"/><rect x="0" y="${y}" width="160" height="${h - 6}" fill="url(#lc${id})"/><path d="${sc} L160 ${y + h - 6} Z" fill="${c}" fill-opacity=".55"/><path d="${sc}" fill="none" stroke="${d}" stroke-width="1.2"/><line x1="0" x2="160" y1="${y + 1}" y2="${y + 1}" stroke="${d}" stroke-width="2"/>`;
        });
        body += `<rect x="0" y="64" width="9" height="114" fill="#000" fill-opacity=".14"/><rect x="151" y="64" width="9" height="114" fill="#000" fill-opacity=".14"/>`;
        return { defs: pat, body };
      }
      case 'mesh': {
        const pat = `<pattern id="ms${id}" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.25" fill="#fff" fill-opacity=".55"/></pattern>`;
        return { defs: pat, body: wraps(id, 60, 182, 30, c, (y, h) => `<rect x="0" y="${y}" width="160" height="${h}" fill="url(#ms${id})"/>`) };
      }
      case 'fabric':
        return { defs: '', body: wraps(id, 58, 184, 21, c, (y, h) => `<path d="M0 ${y + h * 0.35} C40 ${y + h * 0.1} 120 ${y + h * 0.6} 160 ${y + h * 0.3}" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none"/>`) };
      case 'foam': {
        const pat = `<pattern id="fm${id}" width="6" height="5.2" patternUnits="userSpaceOnUse"><path d="M3 0.6 L5.6 2.1 L5.6 4.6 L3 6 L0.4 4.6 L0.4 2.1Z" fill="none" stroke="${d}" stroke-opacity=".45" stroke-width=".7"/></pattern>`;
        return { defs: pat, body: wraps(id, 60, 182, 40, c, (y, h) => `<rect x="0" y="${y}" width="160" height="${h}" fill="url(#fm${id})"/>`) };
      }
    }
    return null;
  }
  function picot(y, d) {
    let s = '';
    for (let x = 3; x < 160; x += 6) s += `<circle cx="${x}" cy="${y}" r="1.4" fill="${d}" fill-opacity=".7"/>`;
    return s;
  }

  function object(kind, c) {
    const d = line(c);
    switch (kind) {
      case 'hardware':
        return `<g fill="none" stroke="${d}" stroke-width="4"><circle cx="58" cy="92" r="16" fill="${c}"/><circle cx="58" cy="92" r="9" fill="#fff"/><rect x="88" y="76" width="34" height="30" rx="5" fill="${c}"/><line x1="95" y1="91" x2="115" y2="91"/></g><g fill="none" stroke="${d}" stroke-width="3.5"><path d="M50 140 h14 a8 8 0 0 1 0 16 h-6"/><path d="M80 140 h14 a8 8 0 0 1 0 16 h-6"/><path d="M110 140 h14 a8 8 0 0 1 0 16 h-6"/></g>`;
      case 'needles':
        return `<rect x="34" y="56" width="92" height="120" rx="4" fill="${shade('#4A4F57', 0.85)}" stroke="#4A4F57" stroke-opacity=".4"/><rect x="34" y="56" width="92" height="26" fill="#4A4F57"/>` + [0, 1, 2, 3, 4].map(i => `<g transform="translate(${50 + i * 15} 96)"><line x1="0" y1="0" x2="0" y2="66" stroke="#6B7078" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="0" cy="8" rx="1.3" ry="4" fill="#fff"/></g>`).join('');
      case 'bow':
        return `<g stroke="${d}" stroke-width="2" fill="${c}"><path d="M80 112 C60 88 36 92 40 112 C36 132 60 136 80 112Z"/><path d="M80 112 C100 88 124 92 120 112 C124 132 100 136 80 112Z"/><path d="M76 116 L64 150 L74 146 L80 156 Z"/><path d="M84 116 L96 150 L86 146 L80 156 Z"/><circle cx="80" cy="112" r="7"/></g>`;
      case 'kit':
        return `<g stroke="${d}" stroke-width="2"><rect x="32" y="76" width="96" height="88" rx="4" fill="${c}"/><rect x="74" y="76" width="12" height="88" fill="${shade(c, -0.25)}"/><rect x="32" y="112" width="96" height="12" fill="${shade(c, -0.25)}"/><path d="M80 112 C62 92 54 104 66 112 M80 112 C98 92 106 104 94 112" fill="none"/></g>`;
      case 'cups':
        return `<g stroke="${d}" stroke-width="2.5" fill="${c}"><path d="M30 150 C30 104 60 84 80 84 L80 150 Z" transform="translate(0 0)"/><path d="M130 150 C130 104 100 84 80 84 L80 150 Z" transform="translate(0 0)"/></g><path d="M30 150 C55 136 105 136 130 150" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>`;
      case 'thread':
        return `<g><path d="M58 70 L102 70 L112 170 L48 170 Z" fill="${c}" stroke="${d}" stroke-width="2"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<line x1="${57 - i * 1.1}" x2="${103 + i * 1.1}" y1="${80 + i * 10}" y2="${78 + i * 10}" stroke="${d}" stroke-opacity=".4"/>`).join('')}<rect x="54" y="62" width="52" height="8" rx="2" fill="#D9C6A0"/><rect x="44" y="170" width="72" height="10" rx="2" fill="#D9C6A0"/></g>`;
      case 'pattern':
        return `<g><rect x="30" y="58" width="100" height="124" rx="3" fill="#F6EFE6" stroke="#B9A88F"/><g fill="none" stroke="${shade('#C2185B', 0)}" stroke-width="1.6"><path d="M48 84 C62 70 98 70 112 84 L108 130 C96 142 64 142 52 130 Z"/><path d="M80 76 L80 138" stroke-dasharray="4 3"/></g><g fill="none" stroke="#3A1626" stroke-opacity=".55"><path d="M44 152 h72 M44 162 h52 M44 172 h62"/></g></g>`;
    }
    return '';
  }

  window.TS = window.TS || {};
  TS.swatch = function (kind, hex, opts = {}) {
    const id = ++uid;
    const t = tape(kind, hex, id);
    if (opts.bare && t) {
      return `<svg class="swatch" viewBox="0 56 160 132" role="img" aria-label="${opts.alt || 'Зразок товару'}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sh${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>${t.defs}</defs>${t.body}</svg>`;
    }
    const label = opts.label ? `<text x="80" y="46" text-anchor="middle" font-family="Golos Text, sans-serif" font-size="10" font-weight="600" fill="#3A1626" letter-spacing=".06em">${opts.label}</text>` : '';
    return `<svg class="swatch" viewBox="0 0 160 200" role="img" aria-label="${opts.alt || 'Зразок товару'}" xmlns="http://www.w3.org/2000/svg">
<defs><mask id="ho${id}"><rect width="160" height="200" fill="#fff"/><circle cx="80" cy="20" r="6" fill="#000"/><rect x="66" y="17" width="28" height="6" rx="3" fill="#000"/></mask>
<linearGradient id="sh${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>${t ? t.defs : ''}</defs>
<g mask="url(#ho${id})"><rect x="8" y="2" width="144" height="196" rx="6" fill="#FFFDFC"/><rect x="8.5" y="2.5" width="143" height="195" rx="5.5" fill="none" stroke="#3A1626" stroke-opacity=".12"/>
${label}${t ? t.body : object(kind, hex)}</g></svg>`;
  };
  TS.shade = shade;
})();
