// Draws the pictures of the start page: bun scripts/art/render.mjs [name…]
// They are small scenes of shapes, lit by a path tracer on the graphics card, so that the docs need
// no photos of others. The results are in the repository. Run it again after a change of a scene.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { pictures } from './pictures.mjs';

const here = new URL('./', import.meta.url);
const tracer = readFileSync(new URL('tracer.glsl', here), 'utf8');
const scenes = Object.fromEntries(
  readFileSync(new URL('scenes.glsl', here), 'utf8')
    .split(/^\/\/# /m)
    .slice(1)
    .map((part) => [part.slice(0, part.indexOf('\n')).trim(), part.slice(part.indexOf('\n'))]),
);
const out = new URL(process.env.OUT ?? '../../src/pictures/', here);
mkdirSync(out, { recursive: true });

const args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({
  channel: 'chromium',
  args: process.platform === 'win32' ? args : args.slice(1),
});
const page = await browser.newPage();
page.on('console', (message) => console.log(message.text()));

const only = process.argv.slice(2);
for (const [name, picture] of Object.entries(pictures)) {
  if (only.length && !only.some((part) => name.startsWith(part))) continue;
  const start = Date.now();
  const { scene, step = 0.9, ...rest } = picture;
  const source = tracer.replace('//#scene', scenes[scene]).replaceAll('STEP', step.toFixed(2));
  const samples = Number(process.env.SAMPLES ?? picture.samples ?? 500);
  const data = await page.evaluate(draw, { source, ...rest, samples });
  const bytes = Buffer.from(data.split(',')[1], 'base64');
  writeFileSync(new URL(`${name}.webp`, out), bytes);
  console.log(`${name} ${(bytes.length / 1024).toFixed(0)} KB, ${(Date.now() - start) / 1000} s`);
}
await browser.close();

/** Runs in the page. */
async function draw(options) {
  const { source, size, samples, eye, target, lens, kind = 0, tint = [], exposure = 1 } = options;
  const quality = options.quality ?? 0.86;
  const scale = 2;
  const [width, height] = size.map((side) => side * scale);
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true });
  gl.getExtension('EXT_color_buffer_float');
  const build = (fragment) => {
    const program = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program));
    return program;
  };
  const trace = build(source);
  // Bright colours keep their hue. After the neutral tone mapping of Khronos.
  const show = build(`#version 300 es
    precision highp float; uniform sampler2D uSum; uniform float uExposure; out vec4 color;
    void main() {
      vec4 sum = texelFetch(uSum, ivec2(gl_FragCoord.xy), 0);
      vec3 c = sum.rgb / sum.a * uExposure;
      float x = min(c.r, min(c.g, c.b)), offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
      c -= offset;
      float peak = max(c.r, max(c.g, c.b));
      if (peak > 0.76) {
        float d = 0.24, next = 1.0 - d * d / (peak + d - 0.76);
        c *= next / peak;
        c = mix(vec3(next), c, 1.0 / (0.15 * (peak - next) + 1.0));
      }
      color = vec4(mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)), 1);
    }`);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const layers = [0, 1].map(() => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, frame };
  });
  gl.viewport(0, 0, width, height);
  gl.useProgram(trace);
  const at = (name) => gl.getUniformLocation(trace, name);
  const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  gl.uniform2f(at('uSize'), width, height);
  gl.uniform3fv(at('uEye'), eye);
  gl.uniform3fv(at('uTarget'), target);
  gl.uniform3fv(at('uLens'), [(lens[0] * Math.PI) / 180, lens[1] ?? 0, lens[2] ?? 1]);
  gl.uniform1f(at('uKind'), kind);
  if (tint.length) gl.uniform3fv(at('uTint'), tint.flatMap(rgb));
  gl.enable(gl.SCISSOR_TEST);
  // Small tiles, or the system takes the card away.
  const tile = 256;
  for (let i = 0; i < samples; i++) {
    gl.uniform1i(at('uFrame'), i);
    gl.bindTexture(gl.TEXTURE_2D, layers[i % 2].texture);
    gl.bindFramebuffer(gl.FRAMEBUFFER, layers[(i + 1) % 2].frame);
    for (let y = 0; y < height; y += tile)
      for (let x = 0; x < width; x += tile) {
        gl.scissor(x, y, tile, tile);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    if (i % 4 === 3) {
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4));
      await new Promise((resolve) => setTimeout(resolve));
    }
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.useProgram(show);
  gl.uniform1f(gl.getUniformLocation(show, 'uExposure'), exposure);
  gl.bindTexture(gl.TEXTURE_2D, layers[samples % 2].texture);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const small = Object.assign(document.createElement('canvas'), {
    width: size[0],
    height: size[1],
  });
  const context = small.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(canvas, 0, 0, size[0], size[1]);
  gl.getExtension('WEBGL_lose_context').loseContext();
  return small.toDataURL('image/webp', quality);
}
