// Generates the extension icons from the same geometry as assets/logo.svg: two
// overlapping discs whose overlap is cut out to form an eye, with a pupil.
// The two discs are the two audiences (people and agents) looking at one page.
// Pure Node (no image dependencies) so anyone can regenerate them.
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};

// Signed distance helpers, in units where the icon spans -1..1.
const roundedSquare = (x, y, half, r) => {
  const dx = Math.abs(x) - (half - r);
  const dy = Math.abs(y) - (half - r);
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
};

// logo.svg uses a 128 unit box; here the icon spans -1..1, so divide by 64.
const DISC_RADIUS = 34 / 64;
const DISC_OFFSET = 16 / 64;
const PUPIL_RADIUS = 8 / 64;

function render(size) {
  const ss = 4; // supersampling per axis
  const rows = [];
  for (let py = 0; py < size; py++) {
    const row = Buffer.alloc(1 + size * 4);
    for (let px = 0; px < size; px++) {
      let alpha = 0;
      let white = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const x = ((px + (sx + 0.5) / ss) / size) * 2 - 1;
          const y = ((py + (sy + 0.5) / ss) / size) * 2 - 1;
          if (roundedSquare(x, y, 1, 28 / 64) > 0) continue;
          alpha++;
          const inTop = Math.hypot(x, y + DISC_OFFSET) < DISC_RADIUS;
          const inBottom = Math.hypot(x, y - DISC_OFFSET) < DISC_RADIUS;
          if (inTop !== inBottom || Math.hypot(x, y) < PUPIL_RADIUS) white++;
        }
      }
      const total = ss * ss;
      const v = alpha ? Math.round((white / alpha) * 255) : 0;
      row.set([v, v, v, Math.round((alpha / total) * 255)], 1 + px * 4);
    }
    rows.push(row);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync('public/icon', { recursive: true });
for (const size of [16, 32, 48, 128]) writeFileSync(`public/icon/${size}.png`, render(size));
