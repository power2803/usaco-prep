// Drawings. cow() draws one cow facing right in a 160 x 120 box.
// Her ear tag shows whatever text you pass in.
window.ART = (() => {
  let id = 0;
  const PATCHES = [
    'M40 30q22-8 30 8t-14 26q-20 4-24-12zM92 24q20 0 22 18t-16 14q-14-8-6-32z',
    'M28 44q10-20 28-16t10 26q-14 18-32 10zM80 58q16-10 30 0t-2 26q-24 4-28-26z',
    'M54 22q26-4 34 14t-10 22q-28 2-24-36zM26 60q14-4 18 8t-10 16q-12-6-8-24z'
  ];
  function cow(tag = '', look = 0) {
    const c = 'cow' + id++;
    return `<g class="cow">
      <path d="M26 40q-14 6-12 30" fill="none" stroke="#0e1f2b" stroke-width="4" stroke-linecap="round"/><circle cx="14" cy="72" r="5" fill="#0e1f2b"/>
      <path d="M44 76h12v40h-12zM100 76h12v40h-12z" fill="#c9d6de"/>
      <path d="M30 76h13v42h-13zM88 76h13v42h-13z" fill="#fff"/>
      <path d="M44 110h12v7h-12zM100 110h12v7h-12zM30 110h13v8h-13zM88 110h13v8h-13z" fill="#0e1f2b"/>
      <path d="M54 82q10 14 22 0z" fill="#f6a5b4"/>
      <clipPath id="${c}"><rect x="22" y="26" width="96" height="60" rx="24"/></clipPath>
      <rect x="22" y="26" width="96" height="60" rx="24" fill="#fff"/>
      <g clip-path="url(#${c})"><path d="${PATCHES[look % 3]}" fill="#0e1f2b"/><path d="M18 72h104v18h-104z" fill="#0e1f2b" opacity=".12"/></g>
      <path d="M118 12q-6-8-2-12M138 12q8-6 6-12" fill="none" stroke="#e9d9a8" stroke-width="5" stroke-linecap="round"/>
      <path d="M112 18q-16-6-20 4 8 10 20 6z" fill="#0e1f2b"/>
      <rect x="106" y="8" width="38" height="46" rx="16" fill="#fff"/>
      <path d="M106 24q0-16 16-16h4q-2 22-20 26z" fill="#0e1f2b"/>
      <rect x="110" y="36" width="42" height="24" rx="12" fill="#f6a5b4"/>
      <circle cx="136" cy="46" r="2.4" fill="#8f3f52"/><circle cx="145" cy="46" r="2.4" fill="#8f3f52"/>
      <circle cx="134" cy="26" r="3.6" fill="#0e1f2b"/><circle cx="135.200" cy="24.800" r="1.200" fill="#fff"/>
      ${tag === '' ? '' : `<path d="M82 22h20l4 6v22a4 4 0 0 1-4 4h-20a4 4 0 0 1-4-4v-22z" fill="#ffd02e" stroke="#0e1f2b" stroke-width="2"/>
      <text x="92" y="46" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="800" font-size="${String(tag).length > 1 ? 17 : 20}" fill="#0e1f2b">${tag}</text>`}
    </g>`;
  }

  // Small picture for each topic in the list.
  const ink = 'stroke="#0e1f2b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const glyph = {
    'lists': `<g fill="#fff" stroke="#0e1f2b" stroke-width="3"><path d="M6 28h22v24h-22zM52 28h22v24h-22z"/><path d="M29 28h22v24h-22z" fill="#ffd02e"/></g><path d="M17 62v4M40 62v4M63 62v4M40 18v-8M36 14l4 4 4-4" ${ink}/>`,
    'speed': `<circle cx="40" cy="44" r="26" fill="#fff" stroke="#0e1f2b" stroke-width="3"/><path d="M40 44v-26a26 26 0 0 1 26 26z" fill="#ffd02e"/><path d="M40 44 54 30M34 10h12M40 10v8M62 20l5 5" ${ink}/>`,
    'recursion': `<path d="M40 16 20 40M40 16l20 24M20 40 10 64M20 40l10 24M60 40 50 64M60 40l10 24" ${ink}/><g stroke="#0e1f2b" stroke-width="3" fill="#fff"><circle cx="40" cy="16" r="8" fill="#ffd02e"/><circle cx="20" cy="40" r="7"/><circle cx="60" cy="40" r="7" fill="#ffd02e"/><circle cx="10" cy="65" r="5"/><circle cx="30" cy="65" r="5"/><circle cx="50" cy="65" r="5"/><circle cx="70" cy="65" r="5" fill="#ffd02e"/></g>`,
    'casework': `<path d="M40 70v-24M40 46q-24 0-24-22M40 46q24 0 24-22M40 46v-26" ${ink}/><g stroke="#0e1f2b" stroke-width="3" fill="#fff"><path d="M8 10h16v14h-16zM32 6h16v14h-16z"/><path d="M56 10h16v14h-16z" fill="#ffd02e"/></g>`,
    'graphs': `<path d="M20 22 56 18M60 26l-6 28M46 60 22 50M16 42l2-10" ${ink}/><g stroke="#0e1f2b" stroke-width="3" fill="#fff"><circle cx="18" cy="22" r="9" fill="#ffd02e"/><circle cx="62" cy="17" r="9"/><circle cx="54" cy="62" r="9"/><circle cx="15" cy="50" r="9" fill="#ffd02e"/></g>`,
    'ad-hoc': `<path d="M26 40a18 18 0 1 1 28 0q-6 6-6 12h-16q0-6-6-12z" fill="#ffd02e" stroke="#0e1f2b" stroke-width="3"/><path d="M33 60h14M35 68h10M40 52v-14l-6-6M40 38l6-6" ${ink}/>`,
    'simulation': `<path d="M8 52h64" ${ink}/><path d="M16 46v12M32 46v12M48 46v12M64 46v12" ${ink}/><path d="M16 36q8-20 16 0 8-20 16 0 8-20 16 0" ${ink} stroke-dasharray="1 6"/><circle cx="64" cy="32" r="8" fill="#c8201b"/>`,
    'complete-search': `<path d="M18 20 62 20 62 60 18 60zM18 20 62 60M62 20 18 60" ${ink}/><g fill="#ffd02e" stroke="#0e1f2b" stroke-width="3"><circle cx="18" cy="20" r="8"/><circle cx="62" cy="20" r="8"/><circle cx="18" cy="60" r="8"/></g><circle cx="62" cy="60" r="8" fill="#c8201b"/>`,
    'sorting': `<g stroke="#0e1f2b" stroke-width="3"><path d="M10 50h12v16h-12z" fill="#fff"/><path d="M26 40h12v26h-12z" fill="#ffd02e"/><path d="M42 28h12v38h-12z" fill="#ffd02e"/><path d="M58 12h12v54h-12z" fill="#fff"/></g>`,
    'sets-dictionaries': `<path d="M12 14h24v18h-24zM12 48h24v18h-24z" fill="#ffd02e" stroke="#0e1f2b" stroke-width="3"/><path d="M42 23h8M42 57h8" ${ink}/><path d="M56 14h14v18h-14zM56 48h14v18h-14z" fill="#fff" stroke="#0e1f2b" stroke-width="3"/>`,
    'greedy': `<path d="M12 12h56v56h-56z" fill="#fff" stroke="#0e1f2b" stroke-width="3"/><path d="M12 12h37v37h-37z" fill="#ffd02e"/><path d="M12 12h56v56h-56zM30.500 12v56M49 12v56M12 30.500h56M12 49h56" ${ink}/><circle cx="58.500" cy="58.500" r="6" fill="#c8201b"/>`,
    'rectangles': `<path d="M8 28h42v38h-42z" fill="#fff" stroke="#0e1f2b" stroke-width="3"/><path d="M30 12h42v36h-42z" fill="#ffd02e" stroke="#0e1f2b" stroke-width="3"/><path d="M30 28h20v20h-20z" fill="#c8201b" stroke="#0e1f2b" stroke-width="3"/>`
  };
  const icon = t => `<svg class="glyph" viewBox="0 0 80 80" aria-hidden="true">${glyph[t]}</svg>`;
  const arrow = '<span class="dot" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h9M8.500 4 12.500 8l-4 4" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

  // The four divisions as a hillside, Bronze at the bottom.
  function hill() {
    const names = ['Bronze', 'Silver', 'Gold', 'Platinum'];
    const steps = names.map((n, i) => {
      const x = i * 180, y = 300 - i * 66;
      return `<path d="M${x} ${y}h182v${420 - y}h-182z" fill="${['#2c8f47', '#27803f', '#217038', '#1b6030'][i]}"/>
        <path d="M${x} ${y}h182v10h-182z" fill="#6cc46a"/>
        <text x="${x + 20}" y="${y + 46}" font-family="Gabarito,sans-serif" font-weight="700" font-size="25" fill="#fff">${n}</text>`;
    }).join('');
    return `<svg class="hill" viewBox="0 0 720 400" role="img" aria-label="Four steps up a hill: Bronze, Silver, Gold, then Platinum. A cow stands on Bronze.">
      <circle cx="96" cy="78" r="40" fill="#ffd02e"/><path d="M300 60q12-26 38-14 20-20 40 2 26-2 24 20h-108q-12-4 6-8z" fill="#fff"/>
      ${steps}
      <path d="M672 102v-74" stroke="#0e1f2b" stroke-width="5" stroke-linecap="round"/><path d="M674 30h40l-10 14 10 14h-40z" fill="#c8201b"/>
      <g transform="translate(20 183)">${cow('B', 1)}</g></svg>`;
  }
  return { cow, icon, arrow, hill };
})();
