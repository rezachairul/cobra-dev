// Blob ungu di WebGL: satu bentuk yang sekaligus menjadi masker reveal. Di atas
// potret isinya lapisan reveal, di luar potret ungu tembus pandang.
// Mengembalikan null jika WebGL tidak tersedia.
import { createLayer } from "./layer";

const VERTEX = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// semua ukuran dalam piksel kanvas, sumbu y ke atas
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uLayer;
uniform vec4 uStage; // kiri, bawah, lebar, tinggi potret
uniform vec2 uCenter, uDir;
uniform float uRadius, uStretch, uSlices, uTime, uPixel;
uniform vec3 uAccent;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}

// irisan horizontal pipih di atas dan bawah blob
float slice(vec2 q, float offset, float i) {
  float half_ = uRadius * (0.55 + 0.45 * sin(uTime * 3.8 + i * 2.1)) * (1.9 - abs(offset));
  float shift = uRadius * 0.45 * sin(uTime * 2.3 + i * 1.7);
  vec2 d = abs(q - vec2(shift, offset * uRadius)) - vec2(half_, uRadius * 0.025 * uSlices);
  return (1.0 - smoothstep(0.0, uPixel, max(d.x, d.y))) * step(0.01, uSlices);
}

void main() {
  vec2 q = gl_FragCoord.xy - uCenter;
  // melar searah gerakan, menipis di sisi tegaknya
  vec2 e = vec2(dot(q, uDir) / (1.0 + uStretch), dot(q, vec2(-uDir.y, uDir.x)) * (1.0 + uStretch * 0.6));
  float wobble = noise(q / uRadius * 1.8 + vec2(uTime * 0.7, -uTime * 0.5)) - 0.5;
  float d = length(e) - uRadius * (1.0 + wobble * 0.2);
  float blob = 1.0 - smoothstep(-uPixel, uPixel, d);

  float slices = max(max(slice(q, 1.55, 0.0), slice(q, 1.18, 1.0)), slice(q, -0.9, 2.0));
  slices = max(slices, max(slice(q, -1.2, 3.0), slice(q, -1.5, 4.0)));

  vec2 uv = (gl_FragCoord.xy - uStage.xy) / uStage.zw;
  vec4 layer = texture2D(uLayer, clamp(uv, 0.0, 1.0));
  layer *= step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);

  vec4 inside = layer + vec4(uAccent, 1.0) * 0.45 * (1.0 - layer.a);
  vec4 color = inside * blob + layer * slices * (1.0 - blob);
  float rim = 1.0 - smoothstep(uPixel, uPixel * 2.5, abs(d));
  gl_FragColor = mix(color, vec4(uAccent, 1.0), rim);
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

    const names = ["uStage", "uCenter", "uDir", "uRadius", "uStretch", "uSlices", "uTime", "uPixel", "uAccent"];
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
    // x, y, radius dalam piksel CSS; dirX, dirY arah gerak (y ke bawah)
    draw({ x, y, radius, stretch, dirX, dirY, slices }, time) {
      if (!layer.ready() || gl.isContextLost()) return;
      if (dirty) upload();

      const cx = x * scale;
      const cy = canvas.height - y * scale;
      const r = radius * scale;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // hanya hitung piksel di sekitar blob
      const reach = Math.ceil(r * Math.max(2, (1 + stretch) * 1.3)) + 4;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(Math.round(cx - reach), Math.round(cy - reach), reach * 2, reach * 2);

      gl.uniform4f(uniforms.uStage, ...stage);
      gl.uniform2f(uniforms.uCenter, cx, cy);
      gl.uniform2f(uniforms.uDir, dirX, -dirY);
      gl.uniform1f(uniforms.uRadius, Math.max(r, 1));
      gl.uniform1f(uniforms.uStretch, stretch);
      gl.uniform1f(uniforms.uSlices, slices);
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
