//# person
// A person of clay. uKind chooses hair and things to wear. Tints: skin, hair, clothes, wall, extra.
float hairOf(vec3 p) {
  vec3 q = p - vec3(0, 0.1, -0.05);
  float cap = egg(q, vec3(0.455, 0.5, 0.45));
  // Open in the face.
  float face = egg(p - vec3(0, -0.13, 0.5), vec3(0.37, 0.42, 0.46));
  int kind = int(uKind);
  if (kind == 0) { // short, with a wave on top
    float top = egg(p - vec3(0.06, 0.45, 0.13), vec3(0.4, 0.17, 0.34));
    float d = smin(smax(cap, -p.y - 0.05 + 0.35 * p.z, 0.08), top, 0.12);
    return smax(d, -face, 0.05);
  }
  if (kind == 1) { // long
    float side = egg(vec3(abs(p.x) - 0.38, p.y + 0.3, p.z + 0.08), vec3(0.17, 0.62, 0.28));
    float d = smin(cap, side, 0.14);
    d = smin(d, egg(p - vec3(0, -0.3, -0.25), vec3(0.46, 0.6, 0.2)), 0.1);
    return smax(d, -face, 0.05);
  }
  if (kind == 2) { // curls
    float d = egg(p - vec3(0, 0.2, -0.08), vec3(0.62, 0.58, 0.54));
    vec3 k = p * 7.0;
    d += 0.035 * (sin(k.x + sin(k.y * 1.3)) * sin(k.y + sin(k.z * 1.2)) * sin(k.z + sin(k.x)));
    d += 0.012 * sin(p.x * 23.0) * sin(p.y * 21.0) * sin(p.z * 22.0);
    return smax(d, -egg(p - vec3(0, -0.12, 0.52), vec3(0.4, 0.43, 0.5)), 0.08) * 0.7;
  }
  if (kind == 3) { // a bun
    float d = smax(cap, -p.y - 0.02 + 0.5 * p.z, 0.06);
    d = smin(d, ball(p - vec3(0, 0.66, -0.1), 0.2), 0.05);
    return smax(d, -face, 0.05);
  }
  if (kind == 4) { // a beanie
    float d = smax(egg(p - vec3(0, 0.13, -0.03), vec3(0.475, 0.5, 0.475)), 0.16 - p.y, 0.03);
    float fold = max(egg(p - vec3(0, 0.13, -0.03), vec3(0.52, 0.56, 0.52)), abs(p.y - 0.2) - 0.075) - 0.018;
    float a = atan(p.z, p.x);
    return min(d + 0.006 * sin(a * 44.0), fold + 0.006 * sin(a * 44.0)) * 0.8;
  }
  // straight, to the chin, with a fringe
  float side = box(vec3(abs(p.x) - 0.36, p.y + 0.08, p.z + 0.07), vec3(0.12, 0.42, 0.3), 0.11);
  float d = smin(cap, side, 0.12);
  float fringe = smax(egg(p - vec3(0, 0.1, 0.02), vec3(0.45, 0.47, 0.46)), 0.16 - p.y, 0.05);
  return min(smax(d, -face, 0.04), fringe);
}
vec2 map(vec3 p) {
  vec2 d = vec2(1e3, 0);
  // Head, a little to the side.
  vec3 h = p - vec3(0, 0.18, 0);
  h.xy = rot(uKind == 1.0 || uKind == 3.0 ? 0.09 : -0.06) * h.xy;
  h.xz = rot(uKind == 2.0 || uKind == 0.0 ? 0.22 : -0.2) * h.xz;
  float head = smin(egg(h, vec3(0.4, 0.45, 0.4)), egg(h - vec3(0, -0.2, 0.06), vec3(0.3, 0.27, 0.3)), 0.1);
  head = smin(head, egg(vec3(abs(h.x) - 0.41, h.y + 0.03, h.z), vec3(0.06, 0.095, 0.05)), 0.03);
  head = smin(head, egg(h - vec3(0, -0.07, 0.42), vec3(0.05, 0.06, 0.055)), 0.05);
  float neck = stick(p, vec3(0, -0.6, -0.05), vec3(0, -0.1, -0.02), 0.16, 0.15);
  d = put(d, smin(head, neck, 0.08), 1.0);
  d = put(d, hairOf(h), uKind == 4.0 ? 6.0 : 2.0);
  // Eyes, brows and a smile.
  vec3 e = vec3(abs(h.x) - 0.145, h.y - 0.02, h.z - 0.372);
  d = put(d, egg(e, vec3(0.036, 0.046, 0.03)), 3.0);
  d = put(d, stick(e, vec3(-0.045, 0.108, 0.0), vec3(0.05, 0.112, -0.022), 0.012, 0.01), 4.0);
  vec3 s = h - vec3(0, -0.12, 0.383);
  s.z += 1.2 * s.x * s.x - 0.42 * s.y - 0.035;
  float arc = length(vec2(length(s.xy) - 0.1, s.z)) - 0.017;
  arc = smax(arc, s.y + 0.05, 0.01) * 0.8;
  d = put(d, arc, 4.0);
  // Clothes.
  float body = smin(egg(p - vec3(0, -1.18, -0.05), vec3(0.78, 0.62, 0.42)), stick(p, vec3(-0.5, -0.95, -0.05), vec3(0.5, -0.95, -0.05), 0.2, 0.2), 0.3);
  body = smin(body, ring(p - vec3(0, -0.53, -0.04), 0.2, 0.065), 0.05);
  d = put(d, body, 5.0);
  if (uKind == 3.0) { // glasses
    vec3 g = vec3(abs(h.x) - 0.155, h.y - 0.01, h.z - 0.43);
    float rim = length(vec2(length(g.xy) - 0.115, g.z)) - 0.013;
    rim = min(rim, stick(h, vec3(-0.045, 0.03, 0.435), vec3(0.045, 0.03, 0.435), 0.012, 0.012));
    d = put(d, rim, 7.0);
  }
  if (uKind == 0.0) { // headphones
    vec3 g = h - vec3(0, 0.1, -0.02);
    float band = smax(length(vec2(length(g.xy) - 0.535, g.z)) - 0.035, -g.y, 0.02);
    vec3 c = vec3(abs(h.x) - 0.47, h.y + 0.02, h.z + 0.01);
    d = put(d, min(band, drum(c.yxz, 0.15, 0.07, 0.04)), 7.0);
  }
  return d;
}
Matter matter(float id, vec3 p, vec3 n) {
  if (id == 1.0) {
    vec3 c = uTint[0];
    float cheek = exp(-14.0 * dot(vec2(abs(p.x) - 0.24, p.y - 0.05), vec2(abs(p.x) - 0.24, p.y - 0.05)) * 3.0) * smoothstep(0.1, 0.4, p.z);
    return Matter(mix(c, c * vec3(1.05, 0.55, 0.5), cheek * 0.55), 0.5, 0.0, 0.7, vec3(0));
  }
  if (id == 2.0) return Matter(uTint[1], 0.42, 0.0, 1.0, vec3(0));
  if (id == 3.0) return Matter(vec3(0.012, 0.01, 0.012), 0.08, 0.0, 1.6, vec3(0));
  if (id == 4.0) return Matter(uTint[1] * 0.5 + vec3(0.03, 0.004, 0.004), 0.5, 0.0, 0.5, vec3(0));
  if (id == 5.0) return Matter(uTint[2], 0.75, 0.0, 0.5, vec3(0));
  return Matter(uTint[4], 0.35, 0.0, 1.0, vec3(0));
}
vec3 env(vec3 d) {
  vec3 c = mix(uTint[3] * 0.5, vec3(0.75, 0.8, 0.9), d.y * 0.5 + 0.5) * 0.75;
  c += vec3(1.0, 0.93, 0.85) * 7.0 * soft(d, vec3(-0.7, 0.8, 0.9), 0.38, 0.1);
  c += uTint[3] * 5.0 * soft(d, vec3(1.0, 0.25, -0.5), 0.4, 0.2);
  return c;
}
vec3 back(vec3 d, vec2 uv) { return uTint[3] * mix(0.8, 1.12, smoothstep(0.0, 1.0, uv.y)); }

//# silk
// Folds of shining cloth between coloured lights. Tints: cloth, three lights, dark.
float folds(vec2 p) {
  p += uKind * 7.3;
  vec2 q = p + 0.55 * vec2(sin(p.y * 1.1 + 0.6 * sin(p.x * 0.9)), sin(p.x * 1.3 + 1.7));
  float h = 0.42 * sin(q.x * 1.6 + 1.3 * sin(q.y * 0.8 + 0.5));
  h += 0.17 * sin(q.x * 3.7 + q.y * 1.4 + 1.2 * sin(q.y * 1.7));
  h += 0.05 * sin(q.x * 8.0 - q.y * 3.1 + 1.6 * sin(q.x * 2.1));
  return h;
}
vec2 map(vec3 p) { return vec2((p.z - folds(p.xy)) * 0.5, 1); }
Matter matter(float id, vec3 p, vec3 n) {
  return Matter(uTint[0], 0.42, 1.0, 1.0, vec3(0));
}
vec3 env(vec3 d) {
  vec3 c = uTint[4] * 0.35;
  c += uTint[1] * 4.5 * soft(d, vec3(-0.9, 0.35, 0.55), 0.34, 0.3);
  c += uTint[2] * 4.0 * soft(d, vec3(0.9, -0.1, 0.6), 0.3, 0.34);
  c += uTint[3] * 5.0 * soft(d, vec3(0.1, 0.9, 0.5), 0.2, 0.3);
  c += vec3(6.0) * soft(d, vec3(0.45, 0.5, 0.9), 0.05, 0.07);
  return c;
}
vec3 back(vec3 d, vec2 uv) { return env(d); }

//# plant
// A plant in a pot. uKind: round leaves, blades, a cactus. Tints: pot, leaves, their other colour, wall, soil.
vec2 leaves(vec3 p) {
  vec2 d = vec2(1e3, 0);
  int kind = int(uKind);
  if (kind == 0) {
    for (int i = 0; i < 13; i++) {
      float f = float(i), a = f * 2.4, r = 0.18 + 0.055 * f;
      float up = 1.42 - 0.062 * f + 0.1 * sin(f * 2.7);
      vec3 at = vec3(cos(a) * r * 1.15, up, sin(a) * r);
      vec3 q = p - at;
      d = put(d, stick(p, vec3(cos(a) * 0.05, 0.3, sin(a) * 0.05), at, 0.018, 0.012), 3.0);
      q.xz = rot(-a) * q.xz;
      q.xy = rot(0.5 + 0.045 * f) * q.xy;
      float s = 0.23 + 0.05 * sin(f * 1.9);
      q.y += 0.35 * dot(q.xz, q.xz);
      d = put(d, drum(q, s, 0.016, 0.014) * 0.8, 2.0);
    }
    return d;
  }
  if (kind == 1) {
    for (int i = 0; i < 9; i++) {
      float f = float(i), a = f * 2.4 + 0.4, tilt = 0.05 + 0.055 * f, tall = 1.52 - 0.1 * f + 0.12 * sin(f * 3.1);
      vec3 q = p - vec3(cos(a) * 0.19, 0.2, sin(a) * 0.19);
      q.xz = rot(-a) * q.xz;
      q.xy = rot(tilt) * q.xy;
      q.xz = rot(0.7 * q.y + 1.2 + 0.5 * sin(f * 5.0)) * q.xz;
      q.y -= tall * 0.5;
      q.z += 0.9 * q.x * q.x;
      float wide = 0.13 * (1.0 - 0.25 * q.y);
      d = put(d, egg(q, vec3(wide, tall * 0.56, 0.03)) * 0.6, 2.0);
    }
    return d;
  }
  float a = atan(p.z, p.x);
  float ribs = 0.03 * abs(cos(a * 7.0));
  float body = stick(p, vec3(0, 0.3, 0), vec3(0, 1.35, 0), 0.31, 0.27) - ribs;
  vec3 q = p - vec3(0.5, 1.0, 0.02);
  float b = atan(q.z, q.x);
  float arm = stick(p, vec3(0.2, 0.75, 0.02), vec3(0.5, 0.84, 0.02), 0.12, 0.13);
  arm = smin(arm, stick(p, vec3(0.5, 0.86, 0.02), vec3(0.5, 1.2, 0.02), 0.145, 0.125) - 0.016 * abs(cos(b * 6.0)), 0.06);
  q = p - vec3(-0.45, 1.0, 0.05);
  float arm2 = smin(stick(p, vec3(-0.2, 0.95, 0.04), vec3(-0.43, 1.02, 0.05), 0.1, 0.11), stick(p, vec3(-0.44, 1.03, 0.05), vec3(-0.44, 1.24, 0.05), 0.12, 0.1) - 0.014 * abs(cos(atan(q.z, q.x) * 6.0)), 0.06);
  d = put(d, smin(body, min(arm, arm2), 0.05) * 0.8, 2.0);
  for (int i = 0; i < 6; i++) {
    float t = float(i) * PI / 3.0;
    d = put(d, egg(p - vec3(cos(t) * 0.085, 1.68, sin(t) * 0.085), vec3(0.075, 0.1, 0.075)), 5.0);
  }
  return put(d, ball(p - vec3(0, 1.72, 0), 0.055), 6.0);
}
vec2 map(vec3 p) {
  // The ground bends up into the wall.
  vec2 d = vec2(smin(p.y + 0.52, p.z + 3.4, 4.0), 0);
  p.xz = rot(0.35) * p.xz;
  float pot = cup(p - vec3(0, -0.12, 0), 0.32, 0.46, 0.4, 0.05);
  pot = min(pot, drum(p - vec3(0, 0.24, 0), 0.51, 0.09, 0.035));
  pot = max(pot, -drum(p - vec3(0, 0.36, 0), 0.43, 0.12, 0.02));
  d = put(d, pot, 1.0);
  d = put(d, egg(p - vec3(0, 0.2, 0), vec3(0.44, 0.08, 0.44)), 4.0);
  vec2 l = leaves(p);
  return l.x < d.x ? l : d;
}
Matter matter(float id, vec3 p, vec3 n) {
  if (id == 0.0) return Matter(uTint[3], 0.6, 0.0, 0.3, vec3(0));
  if (id == 1.0) return Matter(uTint[0], 0.55, 0.0, 0.8, vec3(0));
  if (id == 2.0) {
    float band = uKind == 1.0 ? smoothstep(0.35, 0.75, noise(vec3(p.x * 3.0, p.y * 13.0, p.z * 3.0))) * 0.6 : uKind == 0.0 ? 0.25 * noise(p * 4.0) : 0.35 * smoothstep(0.3, 0.9, abs(cos(atan(p.z, p.x) * 7.0)));
    return Matter(mix(uTint[1], uTint[2], band), 0.36, 0.0, 1.0, vec3(0));
  }
  if (id == 3.0) return Matter(uTint[2] * 0.8, 0.5, 0.0, 0.7, vec3(0));
  if (id == 4.0) return Matter(vec3(0.07, 0.035, 0.022) * (0.6 + 0.8 * noise(p * 40.0)), 0.9, 0.0, 0.1, vec3(0));
  if (id == 5.0) return Matter(uTint[4], 0.5, 0.0, 0.7, vec3(0));
  return Matter(vec3(0.95, 0.6, 0.08), 0.6, 0.0, 0.4, vec3(0));
}
vec3 env(vec3 d) {
  vec3 c = mix(uTint[3] * 0.7, vec3(0.7, 0.78, 0.9), smoothstep(-0.2, 1.0, d.y)) * 0.7;
  c += vec3(1.0, 0.9, 0.76) * 26.0 * soft(d, vec3(-0.75, 0.85, 0.55), 0.17, 0.05);
  return c + vec3(1.0, 0.85, 0.8) * 2.4 * soft(d, vec3(1.0, 0.35, 0.2), 0.4, 0.2);
}
vec3 back(vec3 d, vec2 uv) { return uTint[3] * 0.98; }

//# stage
// A microphone in front of lights. Tints: metal, light, second light, room.
vec2 map(vec3 p) {
  p.xy = rot(-0.5) * p.xy;
  p.yz = rot(0.35) * p.yz;
  vec3 h = p - vec3(0, 0.62, 0);
  float a = atan(h.z, h.x), b = atan(h.y, length(h.xz));
  float mesh = 0.016 * (abs(sin(a * 26.0)) * cos(b) + abs(sin(b * 26.0)));
  vec2 d = vec2((egg(h, vec3(0.5, 0.56, 0.5)) + mesh) * 0.6, 1);
  d = put(d, drum(h - vec3(0, -0.06, 0), 0.535, 0.055, 0.03), 2.0);
  d = put(d, cup(p - vec3(0, -0.13, 0), 0.24, 0.42, 0.24, 0.03), 2.0);
  d = put(d, cup(p - vec3(0, -1.6, 0), 0.17, 0.245, 1.25, 0.03), 3.0);
  return put(d, box(p - vec3(0, -0.85, 0.22), vec3(0.055, 0.13, 0.03), 0.02), 2.0);
}
Matter matter(float id, vec3 p, vec3 n) {
  if (id == 3.0) return Matter(uTint[3] * 0.6 + 0.01, 0.4, 0.0, 1.6, vec3(0));
  return Matter(uTint[0], id == 1.0 ? 0.42 : 0.25, 1.0, 1.0, vec3(0));
}
vec3 env(vec3 d) {
  vec3 c = uTint[3] * 0.5;
  c += uTint[1] * 9.0 * soft(d, vec3(-0.9, 0.5, 0.3), 0.32, 0.14);
  c += uTint[2] * 8.0 * soft(d, vec3(0.95, 0.35, -0.1), 0.3, 0.14);
  return c + vec3(5.0) * soft(d, vec3(0.1, 0.8, 0.8), 0.16, 0.12);
}
vec3 back(vec3 d, vec2 uv) {
  vec3 c = uTint[3] * mix(0.3, 1.3, uv.y);
  // Lamps far behind, out of focus.
  for (int i = 0; i < 26; i++) {
    float f = float(i);
    vec2 at = vec2(hash(vec3(f, 1.7, 3.1)), 0.25 + 0.75 * hash(vec3(2.3, f, 7.7)));
    float r = 0.025 + 0.055 * fract(f * 0.71), l = length((uv - at) * vec2(uSize.x / uSize.y, 1));
    float disc = smoothstep(r, r * 0.9, l) * mix(0.55, 1.0, smoothstep(r * 0.5, r, l));
    c += mix(uTint[1], uTint[2], fract(f * 0.53)) * disc * (0.12 + 0.5 * fract(f * 0.29));
  }
  // A beam from above.
  float beam = abs(uv.x - 0.3 - (1.0 - uv.y) * 0.35) / (0.05 + 0.3 * (1.0 - uv.y));
  return c + uTint[1] * 0.35 * exp(-beam * beam * 2.0) * uv.y;
}

//# arches
// Simple buildings in the evening sun. Tints: stone, second stone, ball, sky, water.
float arch(vec3 p, vec3 b, float r, float up) {
  float hole = max(length(vec2(p.x, max(p.y - up, 0.0))) - r, -p.y - b.y - 1.0);
  return smax(box(p, b, 0.02), -hole, 0.03);
}
vec2 map(vec3 p) {
  vec2 d = vec2(p.y + 1.0 + 0.004 * sin(p.x * 9.0 + 3.0 * sin(p.z * 3.0)) * sin(p.z * 14.0), 0);
  d = put(d, arch(p - vec3(-0.75, 0.05, -0.9), vec3(0.85, 1.3, 0.32), 0.45, 0.35), 1.0);
  d = put(d, arch(p - vec3(0.95, -0.22, -0.35), vec3(0.62, 0.95, 0.42), 0.32, 0.22), 2.0);
  for (int i = 0; i < 6; i++) {
    float f = float(i);
    d = put(d, box(p - vec3(-0.62 + 0.0 * f, -0.94 + 0.12 * f, 0.62 - 0.17 * f), vec3(0.36, 0.13, 0.1), 0.012), 1.0);
  }
  d = put(d, drum(p - vec3(1.62, 0.1, -1.5), 0.36, 1.5, 0.02), 1.0);
  d = put(d, egg(p - vec3(1.62, 1.6, -1.5), vec3(0.4, 0.42, 0.4)), 3.0);
  d = put(d, ball(p - vec3(0.42, -0.72, 0.75), 0.27), 3.0);
  d = put(d, ball(p - vec3(0.95, 1.0, -0.35), 0.26), 3.0);
  return put(d, cup(p - vec3(-1.62, -0.6, 0.15), 0.3, 0.004, 0.42, 0.004), 2.0);
}
Matter matter(float id, vec3 p, vec3 n) {
  if (id == 0.0) return Matter(uTint[4], 0.16, 0.0, 4.0, vec3(0));
  float grain = 0.9 + 0.16 * noise(p * 30.0);
  if (id == 1.0) return Matter(uTint[0] * grain, 0.8, 0.0, 0.3, vec3(0));
  if (id == 2.0) return Matter(uTint[1] * grain, 0.8, 0.0, 0.3, vec3(0));
  return Matter(uTint[2], 0.3, 0.0, 1.2, vec3(0));
}
vec3 env(vec3 d) {
  vec3 c = mix(vec3(1.0, 0.72, 0.55), uTint[3], smoothstep(0.0, 0.55, d.y));
  return c * 0.75 + vec3(1.0, 0.72, 0.45) * 46.0 * soft(d, vec3(-0.85, 0.62, 0.95), 0.12, 0.03);
}
vec3 back(vec3 d, vec2 uv) { return mix(vec3(1.0, 0.72, 0.55), uTint[3], smoothstep(-0.02, 0.4, d.y)); }

//# room
// One piece of furniture on a white ground. uKind: armchair, lamp, table with a vase.
// Tints: cloth, wood, accent, ground.
vec2 map(vec3 p) {
  vec2 d = vec2(smin(p.y, p.z + 3.4, 4.0), 0);
  int kind = int(uKind);
  p.xz = rot(kind == 0 ? -0.55 : 0.3) * p.xz;
  if (kind == 0) {
    vec3 q = p - vec3(0, 0.62, 0.06);
    float seat = box(q, vec3(0.5, 0.15, 0.52), 0.12);
    vec3 b = p - vec3(0, 1.0, -0.48);
    b.yz = rot(0.16) * b.yz;
    b.z += 0.12 * b.x * b.x;
    float rest = box(b, vec3(0.62, 0.52, 0.15), 0.145);
    vec3 a = vec3(abs(p.x) - 0.64, p.y - 0.68, p.z - 0.02);
    float arm = box(a, vec3(0.15, 0.3, 0.56), 0.145);
    float body = smin(smin(seat, rest, 0.03), arm, 0.035);
    body = min(body, box(p - vec3(0, 0.44, 0), vec3(0.62, 0.1, 0.5), 0.06));
    d = put(d, body, 1.0);
    vec3 l = vec3(abs(p.x) - 0.5, p.y, abs(p.z) - 0.4);
    d = put(d, stick(l, vec3(0.05, 0.03, 0.05), vec3(0, 0.36, 0), 0.028, 0.04), 2.0);
    vec3 c = p - vec3(0.16, 0.98, -0.18);
    c.yz = rot(0.35) * c.yz;
    c.xy = rot(0.22) * c.xy;
    float pillow = box(c, vec3(0.27, 0.25, 0.05), 0.05) - 0.07 * smoothstep(0.4, 0.0, length(c.xy));
    return put(d, pillow * 0.8, 3.0);
  }
  if (kind == 1) {
    d = put(d, drum(p - vec3(0, 0.04, 0), 0.3, 0.04, 0.03), 2.0);
    d = put(d, stick(p, vec3(0, 0.05, 0), vec3(0, 1.2, 0), 0.035, 0.035), 2.0);
    vec3 q = p - vec3(0, 1.12, 0);
    float dome = smax(egg(q, vec3(0.56, 0.5, 0.56)), -q.y, 0.05);
    return put(d, dome, 4.0);
  }
  d = put(d, drum(p - vec3(0, 0.78, 0), 0.58, 0.035, 0.03), 2.0);
  d = put(d, cup(p - vec3(0, 0.38, 0), 0.3, 0.12, 0.38, 0.03), 2.0);
  vec3 q = p - vec3(-0.12, 1.02, 0);
  float vase = smin(egg(q, vec3(0.2, 0.2, 0.2)), cup(q - vec3(0, 0.2, 0), 0.06, 0.09, 0.12, 0.02), 0.08);
  d = put(d, vase, 1.0);
  for (int i = 0; i < 5; i++) {
    float f = float(i), a = f * 1.35;
    vec3 at = vec3(cos(a) * 0.2 - 0.12, 1.62 + 0.09 * sin(f * 2.3), sin(a) * 0.2);
    d = put(d, stick(p, vec3(-0.12, 1.25, 0), at, 0.012, 0.01), 5.0);
    d = put(d, (ball(p - at, 0.09) + 0.014 * sin(p.x * 70.0) * sin(p.y * 70.0) * sin(p.z * 70.0)) * 0.6, 3.0);
  }
  d = put(d, box(p - vec3(0.24, 0.84, 0.12), vec3(0.17, 0.025, 0.12), 0.01), 3.0);
  return put(d, box(p - vec3(0.25, 0.885, 0.11), vec3(0.14, 0.02, 0.105), 0.01), 1.0);
}
Matter matter(float id, vec3 p, vec3 n) {
  if (id == 0.0) return Matter(uTint[3], 0.5, 0.0, 0.2, vec3(0));
  if (id == 1.0) return Matter(uTint[0] * (0.92 + 0.12 * noise(p * 60.0)), 0.8, 0.0, 0.5, vec3(0));
  if (id == 2.0) return Matter(uTint[1], 0.35, 0.0, 1.0, vec3(0));
  if (id == 3.0) return Matter(uTint[2], 0.7, 0.0, 0.5, vec3(0));
  if (id == 4.0) return Matter(uTint[0], 0.3, 0.0, 1.0, uTint[0] * mix(1.5, 0.35, smoothstep(1.1, 1.6, p.y)));
  return Matter(vec3(0.1, 0.25, 0.08), 0.5, 0.0, 0.5, vec3(0));
}
vec3 env(vec3 d) {
  vec3 c = vec3(1.0) * mix(0.75, 1.0, d.y * 0.5 + 0.5);
  return c + vec3(1.0, 0.95, 0.88) * 14.0 * soft(d, vec3(-0.7, 0.9, 0.5), 0.2, 0.1);
}
vec3 back(vec3 d, vec2 uv) { return uTint[3]; }

//# record
// A record player in coloured light. Tints: case, light, second light, label, room.
vec2 map(vec3 p) {
  vec2 d = vec2(p.y + 0.3, 0);
  d = put(d, box(p - vec3(0.18, -0.12, 0), vec3(1.5, 0.16, 1.15), 0.06), 1.0);
  d = put(d, drum(p - vec3(-0.12, 0.09, 0), 1.0, 0.045, 0.02), 5.0);
  d = put(d, drum(p - vec3(-0.12, 0.15, 0), 0.97, 0.014, 0.008), 2.0);
  d = put(d, drum(p - vec3(-0.12, 0.166, 0), 0.33, 0.006, 0.004), 3.0);
  d = put(d, drum(p - vec3(-0.12, 0.2, 0), 0.022, 0.05, 0.015), 4.0);
  d = put(d, drum(p - vec3(1.3, 0.14, -0.72), 0.17, 0.12, 0.03), 4.0);
  vec3 a = vec3(1.3, 0.33, -0.72), b = vec3(1.18, 0.31, 0.42), c = vec3(0.62, 0.21, 0.66);
  d = put(d, min(stick(p, a, b, 0.028, 0.028), stick(p, b, c, 0.028, 0.024)), 4.0);
  d = put(d, stick(p, a, a + vec3(0.03, 0.01, -0.3), 0.07, 0.07), 4.0);
  vec3 h = p - c - vec3(-0.08, -0.01, 0.03);
  h.xz = rot(0.42) * h.xz;
  d = put(d, box(h, vec3(0.12, 0.03, 0.055), 0.015), 4.0);
  d = put(d, drum(p - vec3(1.36, 0.06, 0.86), 0.1, 0.05, 0.02), 4.0);
  return put(d, drum(p - vec3(1.36, 0.06, 0.55), 0.06, 0.05, 0.02), 6.0);
}
Matter matter(float id, vec3 p, vec3 n) {
  if (id == 0.0) return Matter(uTint[4], 0.3, 0.0, 1.5, vec3(0));
  if (id == 1.0) return Matter(uTint[0], 0.35, 0.0, 1.2, vec3(0));
  if (id == 2.0) {
    float r = length(p.xz - vec2(-0.12, 0));
    float gap = smoothstep(0.012, 0.0, abs(fract(r * 5.2) - 0.5) / 5.2);
    return Matter(vec3(0.012), mix(0.42, 0.2, gap) + 0.12 * sin(r * 420.0), 0.0, 3.2, vec3(0));
  }
  if (id == 3.0) {
    vec2 q = p.xz - vec2(-0.12, 0);
    float stripe = step(0.5, fract(atan(q.y, q.x) / PI * 4.0));
    return Matter(mix(uTint[3], uTint[2], stripe * step(0.14, length(q))), 0.5, 0.0, 0.6, vec3(0));
  }
  if (id == 6.0) return Matter(vec3(0.2), 0.4, 0.0, 1.0, uTint[2] * 3.0);
  return Matter(vec3(0.85), id == 5.0 ? 0.35 : 0.24, 1.0, 1.0, vec3(0));
}
vec3 env(vec3 d) {
  vec3 c = uTint[4] * 0.6;
  c += uTint[1] * 10.0 * soft(d, vec3(-0.9, 0.55, -0.35), 0.35, 0.15);
  c += uTint[2] * 9.0 * soft(d, vec3(0.9, 0.5, -0.5), 0.34, 0.15);
  return c + vec3(2.4) * soft(d, vec3(0.1, 0.9, 0.5), 0.2, 0.1);
}
vec3 back(vec3 d, vec2 uv) { return uTint[4]; }
