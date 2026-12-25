// Simple drawings for the street. Full art comes later.
const ink = 'stroke="#14201d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const wrap = body => `<svg viewBox="0 0 120 100" aria-hidden="true"><g filter="url(#shaky)" ${ink} fill="none">${body}</g></svg>`;
const face = (skin, hair, extra) => `<path d="M24 98c2-22 14-28 36-28s34 6 36 28z" fill="${extra.coat}"/><path d="M42 40c0-18 8-24 19-24s18 8 18 24-8 30-18 30-19-12-19-30z" fill="${skin}"/>${hair}<path d="M52 40h1M68 40h1" stroke-width="5"/><path d="M49 33l7-2M65 31l7 2M61 42l3 8h-5M54 58c4 3 9 3 13-1" stroke-width="2.4"/>`;

export const ICONS = {
  scan: wrap('<path d="M30 88V58h52v30z" fill="#c9862f"/><path d="M36 58V40h34v18z" fill="#e9dcb4"/><path d="M41 52c4-8 8-8 12 0M55 50c3-6 6-6 9 0" stroke-width="2.4"/><path d="M82 64l22-46M96 18h16"/><circle cx="40" cy="88" r="9" fill="#3a3a30"/><circle cx="73" cy="88" r="9" fill="#3a3a30"/>'),
  tea: wrap('<path d="M18 30L30 8h62l12 22z" fill="#dcc583"/><path d="M42 30l6-22M64 30V8M84 30l-6-22" stroke="#456c55" stroke-width="8"/><path d="M26 30v62M96 30v62"/><path d="M16 60h90v32H16z" fill="#8f653c"/><path d="M62 60V44h22v16z" fill="#8f9688"/><path d="M70 40c-3-4 3-5 0-9M78 40c-3-4 3-5 0-9" stroke="#f1e8c6"/><path d="M34 60l-2-12h14l-2 12z" fill="#c07a3e"/>'),
  diary: wrap('<path d="M14 26l46 6 46-6v58l-46 7-46-7z" fill="#eadcb2"/><path d="M60 32v58M24 42l26 3M24 54l26 3M24 66l18 2M70 45l26-3M70 57l26-3"/><path d="M96 14L78 62l-4 10-2-12 18-48z" fill="#a34a34"/>'),
  report: wrap('<path d="M28 8h62l4 82H32z" fill="#eadcb2"/><path d="M40 24h38M40 38h42M40 48h30"/><path d="M42 74c6-12 8 8 14-4s8 6 20-2" stroke="#1d3a78"/><path d="M34 6l12 16" stroke="#8c9384" stroke-width="5"/>'),
  operator: wrap(face('#b0713f', '<path d="M38 34c0-18 10-26 23-26s22 8 22 26z" fill="#e0a63a"/><path d="M34 34h54"/>', { coat: '#c9702c' })),
  lid: wrap('<path d="M8 62l14-14h80l12 16-10 26H18z" fill="#77745f"/><ellipse cx="60" cy="68" rx="40" ry="15" fill="#7a5236"/><path d="M34 60l46 18M50 55l40 14M40 78l40-20M30 72l30-15" stroke-width="2.4"/><path d="M70 22h42v40H70z" fill="#8a6239"/><path d="M70 36h42M70 49h42"/><circle cx="80" cy="18" r="8" fill="#d58a35"/><circle cx="98" cy="17" r="8" fill="#dba044"/>'),
  surveyor: wrap(face('#8d5a36', '<path d="M40 42c-4-26 8-32 22-32s22 10 18 32c-2-10-8-15-18-15s-18 4-22 15z" fill="#231a18"/><path d="M40 42c-6 14-4 22 2 28M80 42c5 14 4 22-2 28" stroke-width="6"/>', { coat: '#3f6d6b' })),
  boots: wrap('<path d="M22 12h24l2 46 18 12v18H22z" fill="#48604f"/><path d="M66 18h24l1 40 19 11v18H66z" fill="#3d5146"/><path d="M14 78c8-8 16 2 24-3s18 3 30-2 26 2 44 2l2 17H12z" fill="#8a5c37"/><path d="M26 34c6 4 10-3 16 3M70 42c6 4 10-3 16 2" stroke="#a87950" stroke-width="6"/>'),
};
export const HAND = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M13 27V6c0-5 7-5 7 0v14l13 3c4 1 5 4 4 8l-3 14H15L5 31c-2-4 3-7 8-4z" fill="#f3e6c2" stroke="#14201d" stroke-width="2.5" stroke-linejoin="round"/></svg>';
