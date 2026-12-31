// The sticker sheet, as SVG symbols. The band and three tools come from Muỗi (MIT, same author); the rest are drawn here with
// Muỗi's recipe: a silhouette pushed down-right for thickness, a white cut edge, an ink line, a second colour on the side.
const borrowed = import.meta.glob<string>('./muoi/*.svg', { query: '?raw', import: 'default', eager: true });

const INK = '#0B0A10', CREAM = '#FFF9EE';
const DEPTH = 7;

function drawn(id: string, side: string, silhouette: string, face: string) {
  const steps = Array.from({ length: DEPTH + 1 }, (_, i) => i).map(i => `<use href="#${id}-s" x="${i}" y="${i}"/>`).join('');
  return `<symbol id="${id}" viewBox="-6 -6 113 113"><defs><g id="${id}-s">${silhouette}</g></defs><g stroke-linejoin="round" stroke-linecap="round"><g fill="#fff" stroke="#fff" stroke-width="13.5">${steps}</g><g fill="${INK}" stroke="${INK}" stroke-width="6">${steps}</g><g fill="${side}" stroke="${side}" stroke-width=".6">${steps}</g><g stroke="${INK}" stroke-width="4" fill="none">${face}</g></g></symbol>`;
}

const LETTER = {
  O: 'M0 8L7 1L16 0L20 6V26L14 32L4 33L0 28ZM7 9V26L13 24V6Z',
  N: 'M0 1L6 0L14 17L13 2L20 0L19 31L13 33L6 16V31L0 33Z',
  C: 'M19 0L17 8L8 7L7 25L19 22L17 30L5 33L0 27L1 6L7 1Z',
  A: 'M0 33L5 3L16 0L21 31L14 33L13 25H8L6 31ZM8 19H13L10 8Z',
  L: 'M0 1L8 0L7 25L19 22L17 30L0 33Z',
  G: 'M19 1L17 9L8 7L6 25L13 24V19H9L11 13H20L19 29L6 33L0 27L1 6L8 0Z',
};
const letter = (l: keyof typeof LETTER, x: number) => `<path fill-rule="evenodd" fill="${INK}" stroke="none" transform="translate(${x} 0) skewX(-8)" d="${LETTER[l]}"/>`;

const CABINET = '<path d="M8 6H54V82H8Z"/>';
const drawings = [
  // RegASK: a flag planted where the climb was saved.
  drawn('regask', '#4A2FC4', '<path d="M8 80L31 38L42 52L50 40V12H78L71 22L78 32H56V44L80 80Z"/>',
    `<path fill="#A897FF" d="M8 80L31 38L42 52L52 38L80 80Z"/><path fill="${CREAM}" d="M31 38L20 58L28 55L33 63L42 52Z"/><path fill="#FFD21F" d="M52 12H78L71 22L78 32H52Z"/><path d="M52 10V40" stroke-width="5.5"/><path d="M58 68L64 60M46 72L51 65" stroke-width="3.5"/>`),
  // PerxTech: 5 hours down to a quarter of an hour.
  drawn('perx', '#E25E28', '<circle cx="43" cy="50" r="32"/><path d="M34 6H52V22H34ZM66 18L74 26L66 34L58 26Z"/>',
    `<path fill="#FF6A2B" d="M34 6H52V20H34ZM66 18L74 26L68 32L60 24Z"/><circle fill="#FFD21F" cx="43" cy="50" r="32"/><circle fill="${CREAM}" cx="43" cy="50" r="21"/><path fill="#FF2E86" d="M43 50V29A21 21 0 0 1 64 50Z"/><path d="M43 50V33M43 50L36 58" stroke-width="5"/>`),
  // Sakani: a home that answers at once.
  drawn('sakani', '#1E9E57', '<path d="M43 8L82 42L74 50V80H12V50L4 42Z"/>',
    `<path fill="#4DE57A" d="M12 40H74V80H12Z"/><path fill="#21CFFA" d="M43 8L82 42L74 50L43 24L12 50L4 42Z"/><path fill="#FFD21F" stroke-width="3" d="M48 36L30 60H41L37 76L56 53H45Z"/>`),
  // Komi: the creator's camera, live.
  drawn('komi', '#9DB312', '<path d="M6 34L14 26H54L62 34V42L82 30V74L62 62V70L54 78H14L6 70Z"/>',
    `<path fill="#D9F522" d="M58 46L82 30V74L58 58Z"/><path fill="#FF2E86" d="M6 34L14 26H54L62 34V70L54 78H14L6 70Z"/><path fill="${INK}" d="M14 38H52V64H14Z"/><circle fill="#FA233B" stroke="none" cx="24" cy="51" r="6"/><path stroke="${CREAM}" stroke-width="4.5" d="M36 46H45M36 56H45"/>`),
  // UOB: one sign-in opens every door.
  drawn('uob', '#E2BA1D', '<g transform="rotate(-42 45 45)"><path d="M-6 36L6 24H22L34 36V38H92V52H84V64H74V52H66V60H56V52H34V54L22 66H6L-6 54Z"/></g>',
    `<g transform="rotate(-42 45 45)"><path fill="#4F7BFF" d="M-6 36L6 24H22L34 36V38H92V52H84V64H74V52H66V60H56V52H34V54L22 66H6L-6 54Z"/><path fill="${INK}" d="M4 40L10 34H18L24 40V50L18 56H10L4 50Z"/><path stroke="${CREAM}" stroke-width="3.5" d="M40 44H60"/></g>`),
  // ProductPine: the same parcel twice, one order.
  drawn('pine', '#C23B12', '<path d="M43 8L80 24V66L43 84L6 66V24Z"/>',
    `<path fill="#FF6A2B" d="M6 24L43 40V84L6 66Z"/><path fill="#FF8F4D" d="M80 24L43 40V84L80 66Z"/><path fill="#FFD21F" d="M43 8L80 24L43 40L6 24Z"/><path fill="${CREAM}" stroke-width="3" d="M24 16L61 32V46L52 50V36L15 20Z"/><circle fill="#4DE57A" cx="24" cy="58" r="11.5"/><path stroke-width="4.5" d="M18 58L23 63L30 53"/>`),
  drawn('go', '#0A7E9C', '<path d="M20 20H86L74 72H6Z"/>',
    `<path fill="#21CFFA" d="M20 20H86L74 72H6Z"/><g transform="translate(24 28) scale(1.12)">${letter('G', 0)}${letter('O', 25)}</g><path stroke="${CREAM}" stroke-width="4" d="M14 62H22M16 53H22"/>`),
  drawn('helm', '#2438B8', '<circle cx="44" cy="45" r="31"/>' + spokes(38, 9),
    `<g fill="#FFD21F" stroke-width="3.6">${spokes(39, 7)}</g><circle fill="#4F7BFF" cx="44" cy="45" r="28"/><circle fill="${INK}" stroke="none" cx="44" cy="45" r="16.5"/><g stroke="#4F7BFF" stroke-width="5">${spokeLines(18)}</g><circle fill="${CREAM}" stroke-width="3.5" cx="44" cy="45" r="8"/>`),
  drawn('redis', '#8A0F22', '<path d="M43 8L80 24V66L43 82L6 66V24Z"/>',
    `<path fill="#FA233B" d="M43 8L80 24V66L43 82L6 66V24Z"/><path fill="#FF6A7D" d="M43 8L80 24L43 40L6 24Z"/><path d="M6 38L43 54L80 38M6 52L43 68L80 52"/><path fill="#FFD21F" stroke-width="3" d="M46 15L32 25H42L38 33L54 23H44Z"/>`),
  drawn('temporal', '#5B1C94', '<path d="M12 6H72V20L52 43L72 66V80H12V66L32 43L12 20Z"/>',
    `<path fill="${CREAM}" d="M18 18H66L50 40V46L66 68H18L34 46V40Z"/><path fill="#D9F522" stroke-width="3" d="M27 28H57L47 41H37ZM42 54L58 68H26Z"/><path fill="#A83CF0" d="M12 6H72V19H12ZM12 67H72V80H12Z"/>`),
  drawn('traefik', '#C0D920', '<path d="M24 4H60L68 12V74L60 82H24L16 74V12Z"/>',
    `<path fill="#2B2736" d="M24 4H60L68 12V74L60 82H24L16 74V12Z"/><circle fill="#FA233B" cx="42" cy="20" r="9.5"/><circle fill="#FFD21F" cx="42" cy="43" r="9.5"/><circle fill="#4DE57A" cx="42" cy="66" r="9.5"/><path stroke="#fff" stroke-width="3" d="M38 63L41 60"/>`),
  drawn('space', '#B33B0B', '<path d="M12 24H76L86 62V72H2V62Z"/>',
    `<path fill="#FF6A2B" d="M12 24H76L86 62V72H2V62Z"/><path fill="#FFD21F" d="M18 24H70L76 56H12Z"/><path stroke-width="6" d="M29 36V46H59V36"/>`),
  drawn('moon', '#E25E28', '<path d="M50 6A39 39 0 1 0 82 58A33 33 0 0 1 50 6Z"/>',
    `<path fill="#FFD21F" d="M50 6A39 39 0 1 0 82 58A33 33 0 0 1 50 6Z"/><path d="M22 46Q27 52 33 48M42 64Q48 68 53 62" stroke-width="4.5"/><path stroke="#fff" stroke-width="11" d="M62 14H78L64 32H80"/><path stroke-width="5" d="M62 14H78L64 32H80"/>`),
  drawn('mail', '#B01246', '<path d="M6 20H80V72H6Z"/>',
    `<path fill="${CREAM}" d="M6 20H80V72H6Z"/><path fill="#FF2E86" d="M6 20H80L43 52Z"/><path d="M6 72L32 44M80 72L54 44"/>`),
  drawn('medal', '#C2851A', '<path d="M18 4H40L44 14L48 4H70L57 36A24 24 0 1 1 31 36Z"/>',
    `<path fill="#21CFFA" d="M18 4H38L52 36L36 42Z"/><path fill="#FA233B" d="M70 4H50L36 36L52 42Z"/><circle fill="#FFD21F" cx="44" cy="58" r="23"/><path fill="${INK}" stroke="none" d="M44 43L48.500 53L59 54L51 61L53.500 72L44 66L34.500 72L37 61L29 54L39.500 53Z"/>`),
  // The sound switch: a speaker at full blast, and the same one with its cones crossed out.
  drawn('sound-on', '#B01246', `${CABINET}<path d="M66 8L88 4L79 28H90L62 62L69 38H58Z"/>`,
    `<path fill="#FA233B" d="M8 6H54V82H8Z"/><circle fill="${INK}" cx="31" cy="22" r="8"/><circle fill="${INK}" cx="31" cy="55" r="17"/><circle fill="#FFD21F" cx="31" cy="55" r="8"/><path fill="#FFD21F" d="M66 8L88 4L79 28H90L62 62L69 38H58Z"/>`),
  drawn('sound-off', '#2B2736', CABINET,
    `<path fill="#8A8494" d="M8 6H54V82H8Z"/><circle fill="${INK}" cx="31" cy="22" r="8"/><circle fill="${INK}" cx="31" cy="55" r="17"/><path stroke="${CREAM}" stroke-width="5" d="M24 48L38 62M38 48L24 62"/>`),
];

function spokes(r: number, w: number) {
  return Array.from({ length: 7 }, (_, i) => `<rect x="${44 - w / 2}" y="${45 - r}" width="${w}" height="14" rx="2" transform="rotate(${(i * 360) / 7} 44 45)"/>`).join('');
}
function spokeLines(r: number) {
  return Array.from({ length: 7 }, (_, i) => `<path d="M44 45V${45 - r}" transform="rotate(${(i * 360) / 7} 44 45)"/>`).join('');
}

// Louis, from his GitHub avatar: asleep, laughing, black mop with white glints, red hoodie. Same headphones as the band.
type Part = [path: string, colour: string, line: number];
const TAN = '#E8A87C', RED = '#FA233B';
const headparts: Part[] = [
  ['M72 184L46 178L62 156L30 150L54 126L20 104L58 92L36 58L82 66L82 26L120 50L142 10L166 46L204 14L208 52L252 38L242 72L286 78L256 102L290 128L258 138L272 168L244 166L238 190Z', INK, 6],
  ['M100 104Q165 84 236 100Q250 142 228 180Q206 216 170 218Q126 212 106 176Q92 142 100 104Z', TAN, 6],
  ['M106 176Q124 200 152 204Q138 176 116 150L100 140Q98 160 106 176Z', '#C98358', 0],
  ['M90 124L98 72L246 70L254 130L240 112L232 142L212 108L198 150L172 104L156 146L140 108L122 156L112 128L100 150Z', INK, 4],
];
const headlines: Part[] = [
  ['M126 158Q139 145 153 156M190 154Q205 142 219 152', INK, 5.5],
  ['M118 170L122 165M127 171L131 166M136 171L140 166M208 166L212 161M217 165L221 160M226 163L229 158', RED, 3.4],
  ['M172 152L166 163L176 165', INK, 3.6],
  ['M66 100L82 104L72 126L90 128L84 146', '#fff', 4.5],
  ['M218 56L222 78L244 80L238 102L252 112', '#fff', 4.5],
];
const mouth: Part[] = [
  ['M134 174Q178 184 218 166Q220 206 182 212Q142 210 134 174Z', INK, 5],
  ['M150 200Q174 182 206 192Q198 208 182 209Q162 209 150 200Z', '#FF6A7D', 0],
  ['M141 177Q178 185 213 170L211 179Q180 193 146 185Z', '#fff', 0],
];
const body: Part[] = [
  ['M34 250Q42 204 92 192L82 168L152 200L230 166L222 192Q268 204 282 244Z', RED, 6],
  ['M82 168Q96 214 160 222Q222 212 230 166L240 186Q222 238 158 242Q92 236 72 190Z', '#C90F2C', 5],
];
const ribbon: Part[] = [['M60 240L12 237L29 262L15 289L75 278L248 289L307 284L291 261L307 234L245 236Z', RED, 5], ['M40 228L94 224L87 229L207 220L199 226L282 225L274 246L280 280L218 276L222 280L111 275L117 279L41 283L47 258Z', RED, 5]];

const white = (parts: Part[]) => parts.map(([d, , w]) => `<path d="${d}" fill="#fff" stroke="#fff" stroke-width="${w + 11}"/>`).join('');
const solid = (parts: Part[]) => parts.map(([d, fill, w]) => `<path d="${d}" fill="${fill}" ${w ? `stroke="${INK}" stroke-width="${w}"` : ''}/>`).join('');
const strokes = (parts: Part[]) => parts.map(([d, c, w]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`).join('');
const phones = `<g transform="translate(92 146)"><ellipse rx="26" ry="32" fill="${INK}" stroke="#fff" stroke-width="3"/><ellipse cx="-4" rx="20" ry="25" fill="${RED}" stroke="${INK}" stroke-width="4"/><path d="M0 -20L-17 4H-6L-11 19L9 -6H-2Z" fill="${INK}"/></g>`;
const cords = `<g fill="none"><path d="M128 226Q120 238 128 250M196 224Q206 236 198 248" stroke="${INK}" stroke-width="11"/><path d="M128 226Q120 238 128 250M196 224Q206 236 198 248" stroke="#fff" stroke-width="5"/></g>`;

const faceArt = solid(headparts.slice(0, 3)) + strokes(headlines.slice(0, 3)) + solid(mouth) + solid(headparts.slice(3)) + strokes(headlines.slice(3)) + phones;
const G = 'stroke-linejoin="round" stroke-linecap="round"';
const louis = [
  `<symbol id="louis" viewBox="0 -4 310 268"><g ${G}>${white(body)}${white(headparts)}${solid(body)}${cords}${faceArt}</g></symbol>`,
  `<symbol id="louis-tag" viewBox="0 -4 320 312"><g ${G}>${white(body)}${white(headparts)}<g transform="rotate(-6 160 255)">${white(ribbon)}</g>${solid(body)}${faceArt}<g transform="rotate(-6 160 255)">${solid(ribbon)}<g transform="translate(66 233) scale(1.28 1.12)">${letter('O', 0)}${letter('N', 24)}${letter('C', 60)}${letter('A', 84)}${letter('L', 109)}${letter('L', 132)}</g></g></g></symbol>`,
];

function symbol(file: string, svg: string) {
  const id = file.replace(/^.*\/|\.svg$/g, '');
  const box = svg.match(/viewBox="([^"]+)"/)![1];
  const art = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')).replace(/<defs>.*?<\/defs>/s, '').replaceAll('url(#dot)', 'url(#ink-dot)');
  return `<symbol id="${id}" viewBox="${box}">${art}</symbol>`;
}

const inkDot = '<defs><pattern id="ink-dot" patternUnits="userSpaceOnUse" width="5" height="5"><circle cx="1.5" cy="1.5" r="1.3" fill="#09080e"/></pattern></defs>';
export const sheet = inkDot + Object.entries(borrowed).map(([file, svg]) => symbol(file, svg)).join('') + drawings.join('') + louis.join('');
