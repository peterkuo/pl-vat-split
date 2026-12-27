// Custom split-ledger geometric icon for PL VAT 23% & MPP Check.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, r) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.min(Math.max(x, rx + r), rx + rw - r);
  const cy = Math.min(Math.max(y, ry + r), ry + rh - r);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.16;
  const w = n - pad * 2;
  const gap = n * 0.06;
  const leftW = w * 0.62;
  const rightX = pad + leftW + gap;
  const rightW = w - leftW - gap;
  const topH = n * 0.56;
  const splitY = pad + topH + gap;
  const botH = n - pad - splitY;
  const rad = n * 0.06;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const isLeft = inRoundedRect(px, py, pad, pad, leftW, w, rad);
      const isRightTop = inRoundedRect(px, py, rightX, pad, rightW, topH, rad);
      const isRightBot = inRoundedRect(px, py, rightX, splitY, rightW, botH, rad);
      let color = 0x2f5746; // Deep forest green base
      if (isLeft) color = 0xf5f3ec; // Warm cream net block
      else if (isRightTop) color = 0xd9a441; // Brass VAT split block
      else if (isRightBot) color = 0xe6eee9; // Soft sage accent block
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
