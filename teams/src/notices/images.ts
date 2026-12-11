// Sample pictures for the Notices rich-text notices (2026-11-24). Drawn as inline SVG so the locked single-file page
// needs nothing from outside; each is a data URI used as an <img src> in a notice's HTML.
const uri = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\n\s*/g, ''))
const FONT = 'font-family="Inter, Roboto, Arial, sans-serif"'

// typhoon track over Taiwan, with the warning area
export const IMG_TYPHOON = uri(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360" viewBox="0 0 720 360">
  <rect width="720" height="360" fill="#e8f1fb"/>
  <path d="M0 250 Q180 220 360 260 T720 240 V360 H0 Z" fill="#d4e5f7"/>
  <path d="M430 70 C470 90 480 150 470 210 C462 260 440 300 420 310 C405 290 398 240 402 190 C406 140 410 95 430 70 Z" fill="#cfe3c6" stroke="#8fb98a" stroke-width="2"/>
  <text x="420" y="335" ${FONT} font-size="14" fill="#557a52" text-anchor="middle">Taiwan</text>
  <circle cx="560" cy="300" r="110" fill="#f6b8b0" fill-opacity=".35" stroke="#e0685c" stroke-dasharray="6 6"/>
  <path d="M700 340 C650 320 610 310 560 300 C520 290 490 250 470 200" fill="none" stroke="#c2392f" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>
  <g transform="translate(560 300)"><circle r="16" fill="#c2392f"/><path d="M-6 -12 A14 14 0 0 1 12 -4 M6 12 A14 14 0 0 1 -12 4" stroke="#fff" stroke-width="3" fill="none"/></g>
  <circle cx="470" cy="200" r="8" fill="none" stroke="#c2392f" stroke-width="2"/>
  <text x="24" y="40" ${FONT} font-size="22" font-weight="700" fill="#1f2a37">Typhoon track forecast</text>
  <text x="24" y="66" ${FONT} font-size="14" fill="#4b5563">Expected closest to the northern sites: Wed, Nov 25, 06:00–14:00</text>
  <rect x="24" y="290" width="14" height="14" fill="#f6b8b0" stroke="#e0685c"/><text x="46" y="302" ${FONT} font-size="13" fill="#4b5563">Storm-force wind area</text>
</svg>`)

// family day banner
export const IMG_FAMILY = uri(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="280" viewBox="0 0 720 280">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2bb5a3"/><stop offset="1" stop-color="#1b7fc4"/></linearGradient></defs>
  <rect width="720" height="280" rx="0" fill="url(#g)"/>
  <circle cx="620" cy="70" r="40" fill="#ffd45c"/>
  <path d="M0 230 Q120 190 240 220 T480 210 T720 220 V280 H0 Z" fill="#7fd67a"/>
  <g fill="#fff" fill-opacity=".9"><circle cx="520" cy="200" r="12"/><rect x="510" y="212" width="20" height="30" rx="8"/><circle cx="552" cy="208" r="9"/><rect x="545" y="217" width="15" height="24" rx="6"/><circle cx="580" cy="196" r="12"/><rect x="570" y="208" width="20" height="34" rx="8"/></g>
  <g stroke="#fff" stroke-width="2"><line x1="460" y1="40" x2="470" y2="120"/><line x1="490" y1="30" x2="485" y2="110"/></g>
  <ellipse cx="470" cy="34" rx="16" ry="20" fill="#ff7a8a"/><ellipse cx="492" cy="24" rx="16" ry="20" fill="#ffd45c"/>
  <text x="40" y="110" ${FONT} font-size="40" font-weight="800" fill="#fff">Site 5 Family Day</text>
  <text x="40" y="150" ${FONT} font-size="20" fill="#eafff9">Sat, Dec 13 · 10:00–15:00 · campus lawn</text>
</svg>`)

// parking map: lot B closed, use lot D and the shuttle
export const IMG_PARKING = uri(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="340" viewBox="0 0 720 340">
  <rect width="720" height="340" fill="#f4f5f7"/>
  <path d="M0 170 H720 M360 0 V340" stroke="#c9ced6" stroke-width="28"/>
  <path d="M0 170 H720 M360 0 V340" stroke="#fff" stroke-width="2" stroke-dasharray="14 12"/>
  <rect x="60" y="30" width="240" height="110" rx="8" fill="#fde2e0" stroke="#d64545" stroke-width="2"/>
  <path d="M90 50 L270 120 M270 50 L90 120" stroke="#d64545" stroke-width="4" stroke-linecap="round"/>
  <text x="180" y="92" ${FONT} font-size="26" font-weight="800" fill="#b42318" text-anchor="middle">LOT B</text>
  <text x="180" y="160" ${FONT} font-size="13" fill="#b42318" text-anchor="middle">Closed Nov 3–7</text>
  <rect x="420" y="200" width="240" height="110" rx="8" fill="#ddf4e4" stroke="#2f9e5b" stroke-width="2"/>
  <text x="540" y="262" ${FONT} font-size="26" font-weight="800" fill="#1e7a44" text-anchor="middle">LOT D</text>
  <rect x="420" y="30" width="240" height="110" rx="8" fill="#e3ecfa" stroke="#5b84c4" stroke-width="2"/>
  <text x="540" y="92" ${FONT} font-size="20" font-weight="700" fill="#2c4f8a" text-anchor="middle">Main gate</text>
  <path d="M540 200 V140" stroke="#1b6fd1" stroke-width="4" stroke-dasharray="8 8" marker-end="url(#a)"/>
  <defs><marker id="a" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1b6fd1"/></marker></defs>
  <rect x="556" y="158" width="122" height="26" rx="13" fill="#1b6fd1"/><text x="617" y="176" ${FONT} font-size="13" font-weight="600" fill="#fff" text-anchor="middle">Shuttle · 10 min</text>
</svg>`)

// a Workspace screen: booking a room from a meeting invite
export const IMG_RELEASE = uri(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="320" viewBox="0 0 720 320">
  <rect width="720" height="320" fill="#eef1f5"/>
  <rect x="40" y="30" width="640" height="270" rx="10" fill="#fff" stroke="#d6dbe2"/>
  <rect x="40" y="30" width="640" height="40" rx="10" fill="#f7f8fa"/><rect x="40" y="60" width="640" height="10" fill="#f7f8fa"/>
  <circle cx="64" cy="50" r="6" fill="#f26b5b"/><circle cx="84" cy="50" r="6" fill="#f5c04a"/><circle cx="104" cy="50" r="6" fill="#57c26a"/>
  <text x="70" y="108" ${FONT} font-size="18" font-weight="700" fill="#1f2a37">Weekly sync</text>
  <text x="70" y="132" ${FONT} font-size="13" fill="#6b7280">Thu, Nov 27 · 10:00–10:30</text>
  <rect x="70" y="150" width="300" height="36" rx="6" fill="#fff" stroke="#c3c9d2"/><text x="84" y="173" ${FONT} font-size="13" fill="#6b7280">Room</text>
  <rect x="380" y="150" width="140" height="36" rx="6" fill="#1b6fd1"/><text x="450" y="173" ${FONT} font-size="13" font-weight="600" fill="#fff" text-anchor="middle">Book a room</text>
  <rect x="380" y="194" width="260" height="92" rx="8" fill="#fff" stroke="#c3c9d2"/>
  <text x="396" y="218" ${FONT} font-size="13" fill="#1f2a37">7F-Forest · 8 seats · Screen</text>
  <text x="396" y="244" ${FONT} font-size="13" fill="#1f2a37">7F-River · 4 seats</text>
  <text x="396" y="270" ${FONT} font-size="13" fill="#9aa1ab">9F-Lake · booked</text>
  <rect x="380" y="200" width="4" height="26" fill="#1b6fd1"/>
</svg>`)

// service outage illustration (2026-12-03, redrawn after the PM's sample for the Outlook Mobile App notice): a purple
// app window with a wrench, a traffic cone in front, a person carrying a gear, two gears and soft shapes behind
export const IMG_OUTAGE = uri(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480" viewBox="0 0 720 480">
  <rect width="720" height="480" fill="#ffffff"/>
  <circle cx="370" cy="250" r="200" fill="#f1f2f8"/>
  <path d="M168 210 C150 120 230 70 290 100 C320 115 318 170 300 210 Z" fill="#3b46c4"/>
  <path d="M175 160 C205 150 240 165 262 190" fill="none" stroke="#5c68e0" stroke-width="3"/>
  <path d="M300 112 C290 60 330 30 358 40 C392 52 392 100 380 140 L320 150 Z" fill="#f2c335"/>
  <path d="M215 330 L215 405 L520 405 L520 330" fill="#dfe2ec"/>
  <rect x="196" y="400" width="340" height="16" rx="6" fill="#e9ebf2"/>
  <rect x="210" y="140" width="290" height="230" rx="14" fill="#b9a2f0"/>
  <rect x="210" y="140" width="290" height="40" rx="14" fill="#7d63e6"/>
  <rect x="210" y="164" width="290" height="16" fill="#7d63e6"/>
  <circle cx="234" cy="160" r="6" fill="#fff"/><circle cx="254" cy="160" r="6" fill="#fff"/><circle cx="274" cy="160" r="6" fill="#fff"/>
  <circle cx="355" cy="250" r="50" fill="#ffffff"/>
  <path d="M378 226 a18 18 0 0 0 -24 22 l-30 30 a8 8 0 0 0 12 12 l30 -30 a18 18 0 0 0 22 -24 l-11 11 l-10 -3 l-3 -10 Z" fill="#232a6b"/>
  <rect x="290" y="318" width="130" height="22" rx="6" fill="#ffffff"/>
  <path d="M357 335 L382 405 L332 405 Z" fill="#f28c38"/>
  <path d="M347 362 L367 362 L372 377 L342 377 Z" fill="#ffffff"/>
  <rect x="318" y="402" width="78" height="12" rx="4" fill="#f28c38"/>
  <g transform="translate(445 165)"><circle r="34" fill="none" stroke="#e8708a" stroke-width="16" stroke-dasharray="9 6"/><circle r="22" fill="none" stroke="#e8708a" stroke-width="10"/></g>
  <g transform="translate(478 255)"><circle r="40" fill="none" stroke="#e8708a" stroke-width="18" stroke-dasharray="10 7"/><circle r="26" fill="none" stroke="#e8708a" stroke-width="12"/></g>
  <path d="M468 316 C462 340 468 356 476 370 L502 370 C498 350 502 334 494 316 Z" fill="#4c5be0"/>
  <path d="M448 286 C456 270 466 266 472 272 L472 320 Z M506 272 C514 266 524 276 520 290 L492 320 Z" fill="#4c5be0"/>
  <circle cx="482" cy="304" r="10" fill="#f2b38a"/><path d="M472 300 a10 10 0 0 1 20 0 Z" fill="#2c1f4f"/>
  <path d="M478 368 L462 430 L474 432 L490 380 L500 432 L512 430 L500 368 Z" fill="#2c1f4f"/>
  <path d="M458 430 h18 v6 h-22 Z M498 430 h18 v6 h-22 Z" fill="#1c1430"/>
</svg>`)
