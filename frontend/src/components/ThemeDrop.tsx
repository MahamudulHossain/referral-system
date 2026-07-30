import { useEffect, useRef } from "react";

interface Props {
  centerX: number;
  centerY: number;
  targetTheme: string;
  onFinish: () => void;
}

const d = 0.55;
const f = 2200;
const p = { x1: 0.12, y1: 0.72, x2: 0.28, y2: 1 };

function cubicBezier(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const sample = (t: number, a: number, b: number) =>
    3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    sample(mid, p.x1, p.x2) < t ? (lo = mid) : (hi = mid);
  }
  return sample((lo + hi) / 2, p.y1, p.y2);
}

const vertSrc = `
  attribute vec2 p;
  void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const fragSrc = `
  precision highp float;
  uniform vec2 u_res;
  uniform vec2 u_center;
  uniform float u_front;
  uniform float u_spread;
  uniform float u_flatten;
  uniform float u_time;
  uniform float u_fade;

  float wave(float r) {
    float d = r - u_front;
    float amp = exp(-u_front / (u_spread * 0.7));
    float punch = 1.0 + 1.6 * exp(-u_time * 3.5);
    float lambda = 40.0 + u_front * 0.12;
    float sigma = d > 0.0 ? 18.0 + u_front * 0.02 : 40.0 + u_front * 0.05;
    float lead = 1.15 * exp(-d * d / (2.0 * sigma * sigma));
    float rings = sin(6.2832 * r / lambda - u_time * 5.5);
    float win = smoothstep(u_front * 0.12, u_front * 0.4, r)
      * (1.0 - smoothstep(u_front - lambda * 0.35, u_front, r));
    float fall = exp(-(u_front - r) / (u_front * 0.55 + 1.0));
    return (lead + rings * win * fall * 1.1) * amp * punch;
  }

  void main() {
    vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
    vec2 q = p - u_center;
    q.y /= u_flatten;
    float r = length(q);
    float ang = atan(q.y, q.x);
    float wob = sin(ang * 5.0 + u_time * 1.6)
      + 0.6 * sin(ang * 8.0 - u_time * 2.3)
      + 0.4 * sin(ang * 13.0 + u_time * 3.1);
    float rw = r + wob * (3.5 + u_front * 0.012);
    vec2 dir = r > 0.5 ? q / r : vec2(0.0);
    vec2 grad = dir * (wave(rw + 1.5) - wave(rw)) * 24.0;
    vec3 N = normalize(vec3(-grad.x, grad.y, 1.0));
    vec3 L = normalize(vec3(-0.25, 0.55, 0.8));
    vec3 R = reflect(-L, N);
    float spec = pow(max(R.z, 0.0), 80.0);
    float tilt = dot(N, L) - L.z;
    float s = spec * 0.85 + tilt * 0.85;
    float born = smoothstep(2.0, 46.0, r);
    float a = clamp(abs(s), 0.0, 1.0) * (s > 0.0 ? 1.0 : 0.7) * born * u_fade;
    gl_FragColor = vec4(s > 0.0 ? vec3(1.0) : vec3(0.0), a);
  }
`;

function makeShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

function initWebGL(
  canvas: HTMLCanvasElement,
  cx: number, cy: number, spread: number
): (() => void) | undefined {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false });
  if (!gl) return;

  const s = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round((visualViewport?.width ?? innerWidth) * s);
  canvas.height = Math.round((visualViewport?.height ?? innerHeight) * s);

  const vs = makeShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = makeShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  if (!prog) return;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const pos = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  gl.uniform2f(gl.getUniformLocation(prog, "u_res"), canvas.width, canvas.height);
  gl.uniform2f(gl.getUniformLocation(prog, "u_center"), cx * s, cy * s);
  gl.uniform1f(gl.getUniformLocation(prog, "u_spread"), spread * s);
  gl.uniform1f(gl.getUniformLocation(prog, "u_flatten"), d);

  const uFront = gl.getUniformLocation(prog, "u_front");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const uFade = gl.getUniformLocation(prog, "u_fade");

  const g = gl;

  const duration = 4200;
  const start = performance.now();
  let animId = 0;

  function tick(now: number) {
    const elapsed = now - start;
    g.uniform1f(uFront, cubicBezier(elapsed / f) * spread * s);
    g.uniform1f(uTime, elapsed / 1000);

    let fade = 1;
    if (elapsed > f) {
      fade = Math.max(0, 1 - (elapsed - f) / (duration - f));
    }
    g.uniform1f(uFade, fade * fade);

    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.drawArrays(g.TRIANGLES, 0, 3);

    if (elapsed < duration) animId = requestAnimationFrame(tick);
  }
  animId = requestAnimationFrame(tick);

  return () => cancelAnimationFrame(animId);
}

export default function ThemeDrop({ centerX, centerY, targetTheme, onFinish }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const iw = visualViewport?.width ?? innerWidth;
    const ih = visualViewport?.height ?? innerHeight;
    const splashY = Math.min(Math.max(ih * 0.42, centerY + 180), ih - 60);
    const spread = Math.hypot(Math.max(centerX, iw - centerX), Math.max(splashY, ih - splashY) / d) + 40;

    document.documentElement.style.setProperty("--ripple-x", `${centerX}px`);
    document.documentElement.style.setProperty("--ripple-y", `${splashY}px`);

    return initWebGL(canvas, centerX, splashY, spread);
  }, [centerX, centerY]);

  useEffect(() => {
    const drop = dropRef.current;
    if (!drop) return;

    const ih = visualViewport?.height ?? innerHeight;
    const splashY = Math.min(Math.max(ih * 0.42, centerY + 180), ih - 60);
    const dist = Math.max(60, splashY - centerY);

    let cancelled = false;

    const fallAnim = drop.animate(
      [
        { transform: "translate(-50%, 0) scale(0.25)", opacity: 0 },
        { transform: "translate(-50%, 0) scale(0.8, 0.66)", opacity: 1, offset: 0.45 },
        { transform: "translate(-50%, 0) scale(1.06, 0.9)", offset: 0.75 },
        { transform: "translate(-50%, 0) scale(1)" },
      ],
      { duration: 340, easing: "cubic-bezier(0.25, 0, 0.3, 1)", fill: "forwards" }
    );

    fallAnim.finished.then(() => {
      if (cancelled) return;
      drop.style.transformOrigin = "50% 100%";
      return drop.animate(
        [
          { transform: "translate(-50%, 0) scale(1)" },
          { transform: `translate(-50%, ${splashY - centerY + 10}px) scale(0.93, 1.12)`, offset: 0.14 },
          { transform: `translate(-50%, ${splashY - centerY}px) scale(0.95, 1.1)` },
        ],
        { duration: Math.max(360, Math.sqrt(dist) * 27), easing: "cubic-bezier(0.33, 0, 0.67, 0.33)", fill: "forwards" }
      ).finished;
    }).then(() => {
      if (cancelled) return;
      drop.animate(
        [
          { transform: `translate(-50%, ${splashY - centerY}px) scale(0.95, 1.1)`, opacity: 1 },
          { transform: `translate(-50%, ${splashY - centerY}px) scale(1.9, 0.2)`, opacity: 0 },
        ],
        { duration: 170, easing: "cubic-bezier(0.15, 0.6, 0.4, 1)", fill: "forwards" }
      );
    });

    return () => { cancelled = true; };
  }, [centerX, centerY]);

  useEffect(() => {
    const overlay = dropRef.current?.closest(".theme-drop-overlay");
    if (!overlay) return;

    const ih = visualViewport?.height ?? innerHeight;
    const splashY = Math.min(Math.max(ih * 0.42, centerY + 180), ih - 60);

    const droplets = [
      { dx: -34, rise: 18, size: 4, dur: 500 },
      { dx: -20, rise: 26, size: 5, dur: 560 },
      { dx: -8, rise: 30, size: 4, dur: 600 },
      { dx: 9, rise: 28, size: 5, dur: 580 },
      { dx: 22, rise: 23, size: 4, dur: 540 },
      { dx: 35, rise: 16, size: 3, dur: 490 },
    ];

    for (const d of droplets) {
      const el = document.createElement("div");
      el.className = "theme-splash-drop";
      el.innerHTML = "<i></i>";
      el.style.left = `${centerX - d.size / 2}px`;
      el.style.top = `${splashY - d.size}px`;
      el.style.width = `${d.size}px`;
      el.style.height = `${d.size}px`;
      overlay.appendChild(el);

      el.animate(
        [{ transform: "translateX(0)" }, { transform: `translateX(${d.dx}px)` }],
        { duration: d.dur, easing: "linear", fill: "both" }
      );

      const inner = el.firstElementChild;
      if (inner) {
        inner.animate(
          [
            { transform: "translateY(0) scale(1)", opacity: 0.95, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
            { transform: `translateY(${-d.rise}px) scale(0.8)`, opacity: 0.95, offset: 0.52, easing: "cubic-bezier(0.6, 0, 0.85, 0.45)" },
            { transform: "translateY(5px) scale(0.4)", opacity: 0 },
          ],
          { duration: d.dur, fill: "both" }
        );
      }
    }

    const bead = document.createElement("div");
    bead.className = "theme-drop-bead";
    bead.style.left = `${centerX}px`;
    bead.style.top = `${splashY - 5}px`;
    overlay.appendChild(bead);

    bead.animate(
      [
        { transform: "translate(-50%, 0) scale(1)", opacity: 0.9, easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" },
        { transform: "translate(-50%, -46px) scale(0.7)", opacity: 0.9, offset: 0.5, easing: "cubic-bezier(0.55, 0, 0.8, 0.4)" },
        { transform: "translate(-50%, 4px) scale(0.45)", opacity: 0 },
      ],
      { delay: 90, duration: 480, fill: "both" }
    );

    const timeout = setTimeout(() => onFinish(), 2500);
    return () => clearTimeout(timeout);
  }, [centerX, centerY, onFinish]);

  const bgColor = targetTheme === "dark" ? "#111827" : "#f8fafc";

  return (
    <div className="theme-drop-overlay" style={{ colorScheme: targetTheme, "--background-color-base": bgColor } as React.CSSProperties}>
      <canvas ref={canvasRef} className="theme-water" aria-hidden="true" />
      <div
        ref={dropRef}
        className="theme-drop"
        style={{ left: `${centerX}px`, top: `${centerY}px` }}
      >
        <svg viewBox="0 0 40 56" aria-hidden="true">
          <path d="M20 1C20 1 5 21.5 5 36a15 15 0 0 0 30 0C35 21.5 20 1 20 1Z" />
          <ellipse cx="13.5" cy="35" rx="3.5" ry="5.5" />
        </svg>
      </div>
    </div>
  );
}
