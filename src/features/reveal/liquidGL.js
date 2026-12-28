// Masker cair di WebGL. Jejak disimpan di texture beresolusi setengah yang
// memudar pelan; tepinya didistorsi noise saat digambar ke layar.
// Mengembalikan null jika WebGL tidak tersedia.
import { createLayer } from "./layer";

const RADIUS = 0.26; // terhadap lebar kanvas, kira-kira sepertiga lebar potret
const FADE_SECONDS = 1.1;

const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// satu shader, dua tahap: uPass 0 memperbarui jejak, 1 menggambar ke layar
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform int uPass;
uniform sampler2D uMask, uLayer;
uniform vec2 uFrom, uTo, uPixel;
uniform float uRadius, uFade, uTime, uAspect;
varying vec2 vUv;

// satuan lebar kanvas, supaya lingkaran tetap bulat
vec2 square(vec2 uv) { return vec2(uv.x, uv.y / uAspect); }

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}

// irisan horizontal pipih di atas dan bawah gumpalan
float slice(vec2 p, float offset, float i) {
  vec2 head = square(uTo);
  float half_ = uRadius * (0.55 + 0.45 * sin(uTime * 3.8 + i * 2.1)) * (1.9 - abs(offset));
  float shift = uRadius * 0.45 * sin(uTime * 2.3 + i * 1.7);
  vec2 d = abs(p - head - vec2(shift, offset * uRadius)) - vec2(half_, max(uPixel.x, uRadius * 0.025));
  return 1.0 - smoothstep(0.0, uPixel.x, max(d.x, d.y));
}

void main() {
  vec2 p = square(vUv);
  if (uPass == 0) {
    // cap kapsul dari posisi lama ke posisi baru, jadi lintasannya tidak putus
    float stamp = 0.0;
    if (uRadius > 0.001) {
      vec2 a = square(uFrom), ab = square(uTo) - a;
      float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
      stamp = 1.0 - smoothstep(uRadius * 0.55, uRadius * 1.2, length(p - a - ab * h));
    }
    gl_FragColor = vec4(max(texture2D(uMask, vUv).r - uFade, stamp));
    return;
  }
  vec2 flow = vec2(noise(p * 7.0 + uTime * 0.6), noise(p * 7.0 + 19.3 - uTime * 0.5)) - 0.5;
  vec2 fine = vec2(noise(p * 21.0 - uTime * 0.9), noise(p * 21.0 + 7.1 + uTime * 0.8)) - 0.5;
  vec2 offset = flow * 0.055 + fine * 0.014;
  float m = texture2D(uMask, vUv + vec2(offset.x, offset.y * uAspect)).r;
  float alpha = smoothstep(0.38, 0.45, m);
  if (uRadius > 0.001) {
    alpha = max(alpha, max(max(slice(p, 1.55, 0.0), slice(p, 1.18, 1.0)), slice(p, 0.86, 2.0)));
    alpha = max(alpha, max(max(slice(p, -0.9, 3.0), slice(p, -1.2, 4.0)), slice(p, -1.5, 5.0)));
  }
  gl_FragColor = texture2D(uLayer, vUv) * alpha;
}`;

export function createLiquidGL(canvas, base, revealUrl) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false });
  if (!gl) return null;

  let uniforms;
  let program;
  let buffer;
  let layerTexture;
  let masks = []; // dua texture bergantian: baca yang satu, tulis yang lain
  let maskWidth = 0;
  let maskHeight = 0;
  let dirty = false; // lapisan perlu diunggah ulang
  let last = null; // posisi frame sebelumnya
  let lastStamp = -Infinity;

  const layer = createLayer(base, revealUrl, () => (dirty = true));
  if (!layer) return null;

  const createTexture = () => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [name, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    return texture;
  };

  const createMasks = () => {
    masks.forEach(({ texture, frame }) => {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(frame);
    });
    maskWidth = Math.max(1, canvas.width >> 1);
    maskHeight = Math.max(1, canvas.height >> 1);
    masks = [0, 1].map(() => {
      const texture = createTexture();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, maskWidth, maskHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const frame = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      return { texture, frame };
    });
    last = null;
  };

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

    const names = ["uPass", "uMask", "uLayer", "uFrom", "uTo", "uPixel", "uRadius", "uFade", "uTime", "uAspect"];
    uniforms = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
    gl.uniform1i(uniforms.uMask, 0);
    gl.uniform1i(uniforms.uLayer, 1);

    gl.activeTexture(gl.TEXTURE1);
    layerTexture = createTexture();
    gl.activeTexture(gl.TEXTURE0);
    masks = [];
    return true;
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * dpr);
    const height = Math.round(canvas.clientHeight * dpr);
    if (!width || !height || (width === canvas.width && height === canvas.height && masks.length)) return;
    canvas.width = width;
    canvas.height = height;
    createMasks();
    layer.resize(width, height);
  };

  const clear = () => {
    for (const frame of [...masks.map((m) => m.frame), null]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  };

  const onLost = (e) => e.preventDefault();
  const onRestored = () => {
    if (!build()) return;
    createMasks();
    dirty = layer.ready();
  };

  if (!build()) {
    layer.destroy();
    return null;
  }
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  return {
    ready: () => layer.ready() && masks.length > 0,
    // x, y dalam 0..1; strength 0..1; dt detik. True selama masih ada yang terlihat.
    draw(x, y, strength, time, dt) {
      if (!layer.ready() || !masks.length || gl.isContextLost()) return true;
      if (dirty) {
        dirty = false;
        gl.activeTexture(gl.TEXTURE1);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer.canvas);
        gl.activeTexture(gl.TEXTURE0);
      }

      const to = [x, 1 - y];
      const active = strength > 0.01;
      if (active) lastStamp = time;
      if (time - lastStamp > FADE_SECONDS * 1000 + 100) {
        clear();
        last = null;
        return false;
      }

      gl.uniform2f(uniforms.uFrom, ...(last ?? to));
      gl.uniform2f(uniforms.uTo, ...to);
      gl.uniform2f(uniforms.uPixel, 1 / canvas.width, 1 / canvas.height);
      gl.uniform1f(uniforms.uRadius, active ? RADIUS * strength : 0);
      gl.uniform1f(uniforms.uFade, Math.max(dt / FADE_SECONDS, 1 / 255));
      gl.uniform1f(uniforms.uTime, (time / 1000) % 1000);
      gl.uniform1f(uniforms.uAspect, canvas.width / canvas.height);
      last = active ? to : null;

      const [read, write] = masks;
      gl.uniform1i(uniforms.uPass, 0);
      gl.bindTexture(gl.TEXTURE_2D, read.texture);
      gl.bindFramebuffer(gl.FRAMEBUFFER, write.frame);
      gl.viewport(0, 0, maskWidth, maskHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.uniform1i(uniforms.uPass, 1);
      gl.bindTexture(gl.TEXTURE_2D, write.texture);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      masks = [write, read];
      return true;
    },
    destroy() {
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      layer.destroy();
      clear();
      masks.forEach(({ texture, frame }) => {
        gl.deleteTexture(texture);
        gl.deleteFramebuffer(frame);
      });
      masks = [];
      gl.deleteTexture(layerTexture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
