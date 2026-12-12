// A flowing blue field drawn by a small WebGL fragment shader (no library). It is the "source view" inside
// the hero lens and the backdrop of the contact finale.
//
// Cost control: it renders at half resolution (the picture is soft anyway), pauses while off screen or in a
// background tab, and draws a single still frame when the visitor prefers reduced motion. If WebGL is not
// available the element falls back to a plain CSS gradient.
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { useReducedMotion } from "./engine";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_t;
uniform vec2 u_m;
uniform float u_g;
const vec3 C0 = vec3(0.035, 0.05, 0.42);
const vec3 C1 = vec3(0.168, 0.208, 1.0);
const vec3 C2 = vec3(0.30, 0.37, 1.0);
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.02 + vec2(3.1, 1.7); a *= 0.5; }
  return s;
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  float t = u_t * 0.07;
  vec2 q = vec2(fbm(p * 1.5 + t), fbm(p * 1.5 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p * 1.7 + 2.0 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p * 1.7 + 2.0 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p * 1.3 + 2.4 * r);
  vec3 col = mix(C0, C1, smoothstep(0.15, 0.85, f));
  col = mix(col, C2, smoothstep(0.55, 1.0, f * r.x * 2.2) * 0.55);
  vec2 d = (uv - u_m) * vec2(u_res.x / u_res.y, 1.0);
  col += C2 * 0.22 * exp(-dot(d, d) * 10.0) * u_g;
  gl_FragColor = vec4(col, 1.0);
}`;

export type Glow = { x: number; y: number; g: number }; // x, y in 0..1 (y up), g = strength

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader error");
  return s;
}

export function ShaderCanvas({ className = "", glow }: { className?: string; glow?: MutableRefObject<Glow> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) {
      setFailed(true);
      return;
    }
    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link error");
    } catch {
      setFailed(true);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one big triangle
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uT = gl.getUniformLocation(prog, "u_t");
    const uM = gl.getUniformLocation(prog, "u_m");
    const uG = gl.getUniformLocation(prog, "u_g");

    let raf = 0;
    let visible = true;
    let alive = true;
    const t0 = performance.now();

    const size = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.5;
      const w = Math.max(2, Math.round(canvas.clientWidth * scale));
      const h = Math.max(2, Math.round(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const draw = () => {
      size();
      const g = glow?.current;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, reduced ? 14 : (performance.now() - t0) / 1000);
      gl.uniform2f(uM, g ? g.x : 0.5, g ? g.y : 0.5);
      gl.uniform1f(uG, g ? g.g : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = () => {
      raf = 0;
      if (!alive || !visible || document.hidden) return;
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && alive) raf = requestAnimationFrame(loop);
    };

    draw();
    let io: IntersectionObserver | undefined;
    let ro: ResizeObserver | undefined;
    if (reduced) {
      ro = new ResizeObserver(draw); // still image: redraw only when the size changes
      ro.observe(canvas);
    } else {
      io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) start();
      });
      io.observe(canvas);
      start();
    }
    const onVis = () => {
      if (!document.hidden) start();
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      alive = false;
      setFailed(true);
    };
    document.addEventListener("visibilitychange", onVis);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, [reduced, glow]);

  return <canvas ref={ref} className={`${className}${failed ? " shader-fallback" : ""}`} aria-hidden="true" />;
}
