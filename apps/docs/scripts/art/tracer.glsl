#version 300 es
// A small path tracer for shapes that are given as distance functions. A picture adds its own
// `map`, `matter`, `env` and `back`, see scenes.glsl.
precision highp float;
precision highp int;

uniform vec2 uSize;
uniform int uFrame;
uniform sampler2D uSum;
/** Camera: where it is, what it looks at, its field of view, aperture and focus. */
uniform vec3 uEye;
uniform vec3 uTarget;
uniform vec3 uLens;
/** What makes one picture of a kind different from the next. */
uniform float uKind;
uniform vec3 uTint[6];
out vec4 color;

const float PI = 3.14159265;
const float FAR = 40.0;

struct Matter {
  vec3 color;
  float rough;
  float metal;
  /** Strength of the clear coat on what is not metal. */
  float coat;
  vec3 light;
};

uint state;
float rnd() {
  state = state * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return float((word >> 22u) ^ word) / 4294967296.0;
}
vec3 onSphere() {
  float z = rnd() * 2.0 - 1.0, a = rnd() * 2.0 * PI, r = sqrt(max(0.0, 1.0 - z * z));
  return vec3(r * cos(a), r * sin(a), z);
}

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float ball(vec3 p, float r) { return length(p) - r; }
float egg(vec3 p, vec3 r) {
  float a = length(p / r), b = length(p / (r * r));
  return a * (a - 1.0) / b;
}
float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float stick(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(r1, r2, h);
}
/** An upright cylinder with round edges. */
float drum(vec3 p, float r, float h, float e) {
  vec2 d = vec2(length(p.xz) - r, abs(p.y) - h) + e;
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - e;
}
/** The same, wider at one end. */
float cup(vec3 p, float low, float high, float h, float e) {
  float r = mix(low, high, clamp(p.y / h * 0.5 + 0.5, 0.0, 1.0));
  vec2 d = vec2((length(p.xz) - r) * 0.93, abs(p.y) - h) + e;
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - e;
}
float ring(vec3 p, float r, float t) { return length(vec2(length(p.xz) - r, p.y)) - t; }
/** Light from a soft box in a direction. */
float soft(vec3 d, vec3 at, float size, float edge) {
  return smoothstep(cos(size + edge), cos(size), dot(d, normalize(at)));
}

/** The closest thing: its distance, and what it is made of. */
vec2 put(vec2 a, float d, float id) { return d < a.x ? vec2(d, id) : a; }

vec2 map(vec3 p);
Matter matter(float id, vec3 p, vec3 n);
vec3 env(vec3 d);
vec3 back(vec3 d, vec2 uv);

//#scene

vec3 normalAt(vec3 p) {
  const vec2 e = vec2(1, -1) * 0.0007;
  return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}

bool march(vec3 ro, vec3 rd, out float t, out float id) {
  t = 0.004;
  for (int i = 0; i < 170; i++) {
    vec2 h = map(ro + rd * t);
    id = h.y;
    if (h.x < 0.0004 * (1.0 + t)) return true;
    t += h.x * STEP;
    if (t > FAR) return false;
  }
  return true;
}

vec3 follow(vec3 ro, vec3 rd, vec2 uv) {
  vec3 sum = vec3(0), left = vec3(1);
  for (int bounce = 0; bounce < 8; bounce++) {
    float t, id;
    if (!march(ro, rd, t, id)) {
      sum += left * (bounce == 0 ? back(rd, uv) : env(rd));
      break;
    }
    vec3 p = ro + rd * t, n = normalAt(p);
    if (dot(n, rd) > 0.0) n = -n;
    Matter m = matter(id, p, n);
    sum += left * m.light;
    float facing = pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
    float shine = mix((0.04 + 0.96 * facing * (1.0 - m.rough * 0.7)) * m.coat, 1.0, m.metal);
    if (rnd() < shine) {
      rd = normalize(reflect(rd, n) + onSphere() * m.rough * m.rough);
      if (dot(rd, n) <= 0.0) break;
      left *= mix(vec3(1), mix(m.color, vec3(1), facing), m.metal);
    } else {
      rd = normalize(n + onSphere() * 0.999);
      left *= m.color;
    }
    float alive = max(left.r, max(left.g, left.b));
    if (bounce > 2) {
      if (rnd() > alive) break;
      left /= alive;
    }
    ro = p + n * 0.002;
  }
  return min(sum, vec3(12));
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  state = uint(at.x) * 1973u + uint(at.y) * 9277u + uint(uFrame) * 26699u + 1u;
  rnd();
  vec2 uv = (gl_FragCoord.xy + vec2(rnd(), rnd()) - 0.5) / uSize;
  vec2 xy = (uv * 2.0 - 1.0) * vec2(uSize.x / uSize.y, 1);
  vec3 w = normalize(uTarget - uEye), u = normalize(cross(w, vec3(0, 1, 0))), v = cross(u, w);
  vec3 rd = normalize(w + (u * xy.x + v * xy.y) * tan(uLens.x * 0.5));
  vec3 ro = uEye;
  if (uLens.y > 0.0) {
    vec3 focus = ro + rd * uLens.z / dot(rd, w);
    float a = rnd() * 2.0 * PI, r = sqrt(rnd()) * uLens.y;
    ro += (u * cos(a) + v * sin(a)) * r;
    rd = normalize(focus - ro);
  }
  color = texelFetch(uSum, at, 0) + vec4(follow(ro, rd, uv), 1);
}
