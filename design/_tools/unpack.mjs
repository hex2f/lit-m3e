// Decoder for the packed payloads returned by extract.figma.js.
export function unpack(buf, rawLen) {
  let p = 0, range = 0xFFFFFFFF, code = 0;
  const next = () => (p < buf.length ? buf[p++] : 0);
  next(); for (let i = 0; i < 4; i++) code = ((code << 8) | next()) >>> 0;
  const P = new Uint16Array(65536 + 4096 * 4).fill(1024), A = 65536;
  const bit = i => {
    const bd = (range >>> 11) * P[i]; let b;
    if (code < bd) { range = bd; P[i] += (2048 - P[i]) >> 5; b = 0; }
    else { code = (code - bd) >>> 0; range = (range - bd) >>> 0; P[i] -= P[i] >> 5; b = 1; }
    while (range < 16777216) { range = (range << 8) >>> 0; code = ((code << 8) | next()) >>> 0; }
    return b;
  };
  const tree = (base, n) => { let m = 1; for (let i = 0; i < n; i++) m = m * 2 + bit(base + m); return m - (1 << n); };
  const num = base => { const nb = tree(base, 5); let v = 1; for (let i = nb - 2; i >= 0; i--) v = v * 2 + bit(base + 32 + nb * 32 + i); return v; };
  const out = Buffer.alloc(rawLen); let o = 0, rep = 1, st = 0;
  while (o < rawLen) {
    if (bit(A + st)) {
      if (!bit(A + 4 + st)) rep = num(A + 4160);
      const l = num(A + 64); for (let k = 0; k < l; k++, o++) out[o] = out[o - rep]; st = 1;
    } else { out[o] = tree((o ? out[o - 1] : 0) * 256, 8); o++; st = 0; }
  }
  return out;
}
