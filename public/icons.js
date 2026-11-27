// Shared interface icons use a 24-pixel grid and inherit their control's color.
const shapes = {
  home: '<path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  graph: '<path d="M3 3v17h18M7 14l4-4 3 2 6-7"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/>',
  volume:
    '<path d="m11 4-6 5H2v6h3l6 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  notice: '<path d="M5 3h11l3 4v14H5zM14 3v5h5M8 12h8m-8 4h6"/>',
  homework:
    '<path d="m2 10 10-7 10 7m-17 0v10h14V10m-12 3c2-1 4 0 5 1 1-1 3-2 5-1v5c-2-1-3 0-5 1-2-1-3-2-5-1z"/>',
  question:
    '<path d="M15 14H9l-5 4v-4H3V3h14v8m-4 6h3l4 4v-4h1V9h-1"/><path d="M8 7h5m-5 3h3"/>',
  book: '<path d="M2 4c4-1 7 0 10 3 3-3 6-4 10-3v15c-4-1-7 0-10 2-3-2-6-3-10-2zM12 7v14"/>',
  reading:
    '<path d="m4 18 4-12 4 12m-7-4h6m3-4h5m-5 3h5m-5 3h3"/><path d="M2 3h20v18H2z"/>',
  practical:
    '<rect x="4" y="5" width="16" height="17" rx="2"/><rect x="8" y="2" width="8" height="5" rx="1"/><path d="m7 12 1 1 2-3m2 2h4m-9 5 1 1 2-3m2 2h4"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H4m6 6-6-6 6-6"/>',
  chev: '<path d="m8 10 4 4 4-4"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  lamp: '<path d="M8 16c0-3-3-3-3-7a7 7 0 1 1 14 0c0 4-3 4-3 7zm1 3h6m-5 3h4"/>',
  sound: '<path d="M3 11v2m4-6v10m5-14v18m5-14v10m4-6v2"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
};
export function icon(name, size = 20) {
  return (
    '<svg aria-hidden="true" focusable="false" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    (shapes[name] || "") +
    "</svg>"
  );
}
