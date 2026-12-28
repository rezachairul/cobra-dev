// Cairan ungu di WebGL yang sekaligus menjadi masker reveal: ekor kursor (rantai
// titik) dan tiga blob ambient digabung dalam satu bidang jarak, sehingga bisa
// menyatu mulus. Di atas potret terlihat lapisan reveal, di luar potret ungu.
// Mengembalikan null jika WebGL tidak tersedia.
import { createLayer } from "./layer";

const VERTEX = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const LINKS = 6; // titik rantai kursor
export const DROPS = 3; // blob ambient

// semua ukuran dalam piksel kanvas, sumbu y ke atas
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uLayer;
uniform vec4 uStage; // kiri, bawah, lebar, tinggi potret
uniform vec4 uChain[${LINKS}]; // x, y, radius, kekuatan
uniform vec4 uDrop[${DROPS}]; // x, y, radius, intip
uniform float uDropTint, uTint, uLine, uSoft, uWarp, uWarpScale, uBands, uMerge, uTime, uPixel;
uniform vec3 uAccent;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}
float cover(float d) { return 1.0 - smoothstep(-uSoft, uSoft, d); }
// gabungan halus; z = porsi bentuk pertama
vec2 smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return vec2(mix(b, a, h) - k * h * (1.0 - h), h);
}

void main() {
  vec2 n = gl_FragCoord.xy / uWarpScale;
  vec2 p = gl_FragCoord.xy + uWarp * (vec2(noise(n + uTime * 0.45), noise(n + 19.3 - uTime * 0.4)) - 0.5);

  float chain = 1e5;
  float strength = 0.0;
  for (int i = 0; i < ${LINKS - 1}; i++) {
    vec4 a = uChain[i], b = uChain[i + 1];
    vec2 ab = b.xy - a.xy;
    float h = clamp(dot(p - a.xy, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    float radius = mix(a.z, b.z, h);
    if (radius < 0.5) continue;
    float d = length(p - a.xy - ab * h) - radius;
    chain = min(chain, d);
    strength = max(strength, mix(a.w, b.w, h) * cover(d));
  }
  strength /= max(cover(chain), 0.001);

  float drops = 1e5;
  float peek = 0.0;
  for (int i = 0; i < ${DROPS}; i++) {
    vec4 drop = uDrop[i];
    if (drop.z < 0.5) continue;
    vec2 blend = smin(length(p - drop.xy) - drop.z, drops, uMerge);
    drops = blend.x;
    peek = mix(peek, drop.w, blend.y);
  }

  vec2 all = smin(chain, drops, uMerge);
  float d = all.x;
  float reveal = mix(peek, min(strength, 1.0), all.y);
  float tint = mix(uDropTint, uTint * min(strength, 1.0), all.y);
  float mask = cover(d);
  float line = uLine * (1.0 - smoothstep(0.0, uPixel * 1.6, abs(d)));

  if (uBands > 0.0) {
    // inti penuh, ke luar jadi irisan mengikuti garis kontur
    float phase = fract(d / uBands - uTime * 0.35);
    float stripe = smoothstep(0.0, 0.08, phase) * (1.0 - smoothstep(0.5, 0.58, phase));
    float outer = 1.0 - smoothstep(0.0, uBands * 3.0, d);
    float core = cover(d + uBands * 1.6);
    mask = max(core, stripe * outer);
    float edge = 1.0 - smoothstep(0.0, uPixel * 1.4 / uBands, min(phase, abs(phase - 0.54)));
    line = uLine * edge * outer * (1.0 - core) * max(reveal, tint * 3.0);
  }

  vec2 uv = (gl_FragCoord.xy - uStage.xy) / uStage.zw;
  vec4 layer = texture2D(uLayer, clamp(uv, 0.0, 1.0));
  layer *= step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);

  vec4 color = layer * mask * reveal;
  color += vec4(uAccent, 1.0) * tint * mask * (1.0 - color.a);
  gl_FragColor = mix(color, vec4(uAccent, 1.0), line * min(reveal + tint * 2.0, 1.0));
}`;

// base = <img> foto, revealUrl = gambar lapisan kedua
export function createLiquid(canvas, base, revealUrl) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false });
  if (!gl) return null;

  let uniforms;
  let program;
  let buffer;
  let texture;
  let dirty = false; // lapisan perlu diunggah ulang
  let scale = 1; // piksel kanvas per piksel CSS
  let stage = [0, 0, 1, 1];

  const layer = createLayer(base, revealUrl, () => (dirty = true));
  if (!layer) return null;

  const build = () => {
    program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);

    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const names = ["uStage", "uChain", "uDrop", "uDropTint", "uTint", "uLine", "uSoft", "uWarp", "uWarpScale", "uBands", "uMerge", "uTime", "uPixel", "uAccent"];
    uniforms = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));

    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [name, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    return true;
  };

  const upload = () => {
    dirty = false;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer.canvas);
    // warna aksen ikut tema, lapisan digambar ulang saat tema berubah
    const hex = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    gl.uniform3f(uniforms.uAccent, ...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
  };

  const onLost = (e) => e.preventDefault();
  const onRestored = () => {
    if (build()) dirty = layer.ready();
  };

  if (!build()) {
    layer.destroy();
    return null;
  }
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  return {
    ready: layer.ready,
    // ukuran dalam piksel CSS; box = posisi potret di dalam kanvas
    resize(width, height, box) {
      scale = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      stage = [box.x, height - box.y - box.height, box.width, box.height].map((v) => v * scale);
      layer.resize(Math.round(box.width * scale), Math.round(box.height * scale));
    },
    // chain dan drops: [x, y, radius, kekuatan] dalam piksel CSS, y ke bawah
    draw(chain, drops, style, time) {
      if (!layer.ready() || gl.isContextLost()) return;
      if (dirty) upload();

      const points = [...chain, ...drops];
      const pack = (list) => list.flatMap(([x, y, r, w]) => [x * scale, canvas.height - y * scale, r * scale, w]);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // hanya hitung piksel di sekitar bentuk yang ada
      const margin = style.warp + style.softness + style.ambient.merge + style.bands * 3 + 4;
      const shown = points.filter((p) => p[2] >= 0.5);
      if (!shown.length) return;
      const left = Math.min(...shown.map((p) => p[0] - p[2])) - margin;
      const right = Math.max(...shown.map((p) => p[0] + p[2])) + margin;
      const top = Math.min(...shown.map((p) => p[1] - p[2])) - margin;
      const bottom = Math.max(...shown.map((p) => p[1] + p[2])) + margin;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(Math.floor(left * scale), Math.floor(canvas.height - bottom * scale), Math.ceil((right - left) * scale), Math.ceil((bottom - top) * scale));

      gl.uniform4f(uniforms.uStage, ...stage);
      gl.uniform4fv(uniforms.uChain, pack(chain));
      gl.uniform4fv(uniforms.uDrop, pack(drops));
      gl.uniform1f(uniforms.uDropTint, style.ambient.tint);
      gl.uniform1f(uniforms.uTint, style.tint);
      gl.uniform1f(uniforms.uLine, style.line);
      gl.uniform1f(uniforms.uSoft, style.softness * scale);
      gl.uniform1f(uniforms.uWarp, style.warp * scale);
      gl.uniform1f(uniforms.uWarpScale, style.warpScale * scale);
      gl.uniform1f(uniforms.uBands, style.bands * scale);
      gl.uniform1f(uniforms.uMerge, style.ambient.merge * scale);
      gl.uniform1f(uniforms.uTime, (time / 1000) % 1000);
      gl.uniform1f(uniforms.uPixel, scale);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      layer.destroy();
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
