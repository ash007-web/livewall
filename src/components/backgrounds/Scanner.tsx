import { memo, useEffect, useRef } from 'react';
import './Scanner.css';

export interface ScannerProps {
  color1?: string;
  color2?: string;
  color3?: string;
  lightMode?: boolean;
  opacity?: number;
  brightness?: number;
  speed?: number;
  sweepSpeed?: number;
  sweepWidth?: number;
  trail?: number;
  scale?: number;
  frequency?: number;
  ripple?: number;
  bandDensity?: number;
  lineWidth?: number;
  glow?: number;
  scanDirection?: 'vertical' | 'horizontal';
  colorSpread?: number;
  vignette?: number;
  scanline?: boolean;
  grain?: boolean;
  mouseInteraction?: boolean;
  mouseMode?: 'repel' | 'attract';
  mouseRadius?: number;
  mouseStrength?: number;
  clickEffect?: 'ping' | 'none';
  intro?: boolean;
  dpr?: number;
}

interface PingState {
  x: number;
  y: number;
  startTime: number;
  active: number;
}

interface PointerState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  active: number;
  targetActive: number;
  isDown: boolean;
  lastPingAt: number;
}

const VERTEX_SHADER_SOURCE = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform vec3 u_color3;
uniform float u_lightMode;
uniform float u_opacity;
uniform float u_brightness;
uniform float u_speed;
uniform float u_sweepSpeed;
uniform float u_sweepWidth;
uniform float u_trail;
uniform float u_scale;
uniform float u_frequency;
uniform float u_ripple;
uniform float u_bandDensity;
uniform float u_lineWidth;
uniform float u_glow;
uniform float u_isHorizontal;
uniform float u_colorSpread;
uniform float u_vignette;
uniform float u_mouseInteraction;
uniform float u_mouseMode;
uniform vec2 u_mouse;
uniform float u_mouseActive;
uniform float u_mouseRadius;
uniform float u_mouseStrength;
uniform vec4 u_pings[4];

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Pointer displacement (repel or attract)
  vec2 mousePos = vec2(u_mouse.x * aspect, u_mouse.y);
  vec2 toPixel = p - mousePos;
  float dist = length(toPixel);
  float radius = max(u_mouseRadius * aspect * 0.5, 0.001);

  vec2 displacedUv = uv;
  float mouseHighlight = 0.0;

  if (u_mouseInteraction > 0.5 && u_mouseActive > 0.001 && dist < radius) {
    float falloff = smoothstep(radius, 0.0, dist);
    vec2 dir = dist > 0.0001 ? normalize(toPixel) : vec2(0.0);
    float signDir = u_mouseMode > 0.5 ? -1.0 : 1.0;
    displacedUv += dir * falloff * u_mouseStrength * 0.035 * signDir * u_mouseActive;
    mouseHighlight = falloff * u_mouseActive * 0.45;
  }

  // Click / tap expanding ripples
  float pingWave = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 ping = u_pings[i];
    if (ping.w > 0.5) {
      float age = u_time - ping.z;
      if (age >= 0.0 && age < 1.8) {
        vec2 pingPos = vec2(ping.x * aspect, ping.y);
        float pDist = length(p - pingPos);
        float ringRadius = age * 0.65;
        float ringWidth = 0.08 + age * 0.04;
        float ring = exp(-pow((pDist - ringRadius) / ringWidth, 2.0));
        float fade = 1.0 - smoothstep(0.0, 1.8, age);
        pingWave += ring * fade;
        vec2 pDir = pDist > 0.0001 ? normalize(p - pingPos) : vec2(0.0);
        displacedUv += pDir * ring * fade * 0.018;
      }
    }
  }

  float primaryAxis = mix(displacedUv.x, displacedUv.y, u_isHorizontal);
  float crossAxis = mix(displacedUv.y, displacedUv.x, u_isHorizontal);

  // Subtle ambient ripple
  float wave = sin(crossAxis * u_frequency * 6.28318 + u_time * u_speed * 6.0) * u_ripple * 0.02;
  float coord = (primaryAxis + wave) * u_scale * u_bandDensity;

  float cell = fract(coord);
  float distToLine = abs(cell - 0.5) * 2.0;
  float halfWidth = clamp(u_lineWidth * 0.08, 0.01, 0.45);
  float lineCore = 1.0 - smoothstep(halfWidth * 0.5, halfWidth, distToLine);
  float lineGlow = exp(-distToLine * (6.0 - u_glow * 4.0)) * u_glow;

  // Travelling sweep wave
  float sweepPos = fract(u_time * u_sweepSpeed);
  float sweepDist = primaryAxis - sweepPos;
  if (sweepDist < 0.0) sweepDist += 1.0;
  float sweepTrail = exp(-sweepDist / max(u_trail * 0.25, 0.02)) * step(sweepDist, u_sweepWidth * 0.25);

  float intensity = lineCore + lineGlow + (lineCore * sweepTrail * 0.85) + (lineCore * (mouseHighlight + pingWave * 1.35));

  // Color blend across axis
  float cMix = fract(primaryAxis * (1.0 + u_colorSpread * 2.0) + u_time * u_speed * 0.2);
  vec3 col = mix(u_color1, u_color2, smoothstep(0.0, 0.5, cMix));
  col = mix(col, u_color3, smoothstep(0.5, 1.0, cMix));

  if (u_lightMode > 0.5) {
    col *= u_brightness;
  } else {
    col *= (1.0 + u_brightness * 0.2);
  }

  // Soft edge vignette
  vec2 centered = uv - 0.5;
  float vig = 1.0 - dot(centered, centered) * u_vignette * 1.2;
  float alpha = clamp(intensity * u_opacity * clamp(vig, 0.2, 1.0), 0.0, 0.92);

  fragColor = vec4(col, alpha);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [0.66, 0.63, 0.8];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const Scanner = memo(function Scanner({
  color1 = '#A9A0CC',
  color2 = '#BCA5F5',
  color3 = '#DCCFFF',
  lightMode = true,
  opacity = 0.28,
  brightness = 0.85,
  speed = 0.12,
  sweepSpeed = 0.045,
  sweepWidth = 2.2,
  trail = 0.4,
  scale = 1.5,
  frequency = 1.5,
  ripple = 0.12,
  bandDensity = 8,
  lineWidth = 0.9,
  glow = 0.15,
  scanDirection = 'vertical',
  colorSpread = 0.12,
  vignette = 0.25,
  mouseInteraction = true,
  mouseMode = 'repel',
  mouseRadius = 0.45,
  mouseStrength = 0.75,
  clickEffect = 'ping',
  dpr = 0.75,
}: ScannerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      time: gl.getUniformLocation(program, 'u_time'),
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      color1: gl.getUniformLocation(program, 'u_color1'),
      color2: gl.getUniformLocation(program, 'u_color2'),
      color3: gl.getUniformLocation(program, 'u_color3'),
      lightMode: gl.getUniformLocation(program, 'u_lightMode'),
      opacity: gl.getUniformLocation(program, 'u_opacity'),
      brightness: gl.getUniformLocation(program, 'u_brightness'),
      speed: gl.getUniformLocation(program, 'u_speed'),
      sweepSpeed: gl.getUniformLocation(program, 'u_sweepSpeed'),
      sweepWidth: gl.getUniformLocation(program, 'u_sweepWidth'),
      trail: gl.getUniformLocation(program, 'u_trail'),
      scale: gl.getUniformLocation(program, 'u_scale'),
      frequency: gl.getUniformLocation(program, 'u_frequency'),
      ripple: gl.getUniformLocation(program, 'u_ripple'),
      bandDensity: gl.getUniformLocation(program, 'u_bandDensity'),
      lineWidth: gl.getUniformLocation(program, 'u_lineWidth'),
      glow: gl.getUniformLocation(program, 'u_glow'),
      isHorizontal: gl.getUniformLocation(program, 'u_isHorizontal'),
      colorSpread: gl.getUniformLocation(program, 'u_colorSpread'),
      vignette: gl.getUniformLocation(program, 'u_vignette'),
      mouseInteraction: gl.getUniformLocation(program, 'u_mouseInteraction'),
      mouseMode: gl.getUniformLocation(program, 'u_mouseMode'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      mouseActive: gl.getUniformLocation(program, 'u_mouseActive'),
      mouseRadius: gl.getUniformLocation(program, 'u_mouseRadius'),
      mouseStrength: gl.getUniformLocation(program, 'u_mouseStrength'),
      pings: gl.getUniformLocation(program, 'u_pings'),
    };

    const pings: PingState[] = [
      { x: 0, y: 0, startTime: -10, active: 0 },
      { x: 0, y: 0, startTime: -10, active: 0 },
      { x: 0, y: 0, startTime: -10, active: 0 },
      { x: 0, y: 0, startTime: -10, active: 0 },
    ];
    let pingCursor = 0;

    const pointer: PointerState = {
      x: 0.5,
      y: 0.5,
      targetX: 0.5,
      targetY: 0.5,
      active: 0,
      targetActive: 0,
      isDown: false,
      lastPingAt: 0,
    };

    let rafId = 0;
    let contextLost = false;
    const startTimeMs = performance.now();
    let lastFrameMs = 0;
    const frameIntervalMs = 1000 / 30;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const effectiveDpr = Math.min(Math.max(dpr, 0.25), window.devicePixelRatio || 1);
      const w = Math.max(1, Math.floor(window.innerWidth * effectiveDpr));
      const h = Math.max(1, Math.floor(window.innerHeight * effectiveDpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const toNormalizedUv = (clientX: number, clientY: number): [number, number] => {
      const nx = Math.min(1, Math.max(0, clientX / Math.max(window.innerWidth, 1)));
      const ny = Math.min(1, Math.max(0, 1 - clientY / Math.max(window.innerHeight, 1)));
      return [nx, ny];
    };

    const triggerPing = (nx: number, ny: number) => {
      if (clickEffect !== 'ping') return;
      const nowMs = performance.now();
      if (nowMs - pointer.lastPingAt < 80) return;
      pointer.lastPingAt = nowMs;
      pings[pingCursor] = {
        x: nx,
        y: ny,
        startTime: (nowMs - startTimeMs) / 1000,
        active: 1,
      };
      pingCursor = (pingCursor + 1) % pings.length;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!mouseInteraction) return;
      const [nx, ny] = toNormalizedUv(e.clientX, e.clientY);
      pointer.x = nx;
      pointer.y = ny;
      pointer.targetX = nx;
      pointer.targetY = ny;
      pointer.targetActive = 1;
      pointer.isDown = true;
      triggerPing(nx, ny);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!mouseInteraction) return;
      const [nx, ny] = toNormalizedUv(e.clientX, e.clientY);
      pointer.targetX = nx;
      pointer.targetY = ny;
      pointer.targetActive = 1;
    };

    const onPointerRelease = (e: PointerEvent) => {
      pointer.isDown = false;
      if (e.pointerType !== 'mouse') {
        pointer.targetActive = 0;
      }
    };

    const onPointerLeave = () => {
      pointer.isDown = false;
      pointer.targetActive = 0;
    };

    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);
    const c3 = hexToRgb(color3);

    const drawFrame = (nowMs: number) => {
      if (contextLost) return;

      pointer.x += (pointer.targetX - pointer.x) * 0.18;
      pointer.y += (pointer.targetY - pointer.y) * 0.18;
      pointer.active += (pointer.targetActive - pointer.active) * 0.12;

      const elapsedSec = (nowMs - startTimeMs) / 1000;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform1f(uniforms.time, elapsedSec);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform3f(uniforms.color1, c1[0], c1[1], c1[2]);
      gl.uniform3f(uniforms.color2, c2[0], c2[1], c2[2]);
      gl.uniform3f(uniforms.color3, c3[0], c3[1], c3[2]);
      gl.uniform1f(uniforms.lightMode, lightMode ? 1 : 0);
      gl.uniform1f(uniforms.opacity, opacity);
      gl.uniform1f(uniforms.brightness, brightness);
      gl.uniform1f(uniforms.speed, speed);
      gl.uniform1f(uniforms.sweepSpeed, sweepSpeed);
      gl.uniform1f(uniforms.sweepWidth, sweepWidth);
      gl.uniform1f(uniforms.trail, trail);
      gl.uniform1f(uniforms.scale, scale);
      gl.uniform1f(uniforms.frequency, frequency);
      gl.uniform1f(uniforms.ripple, ripple);
      gl.uniform1f(uniforms.bandDensity, bandDensity);
      gl.uniform1f(uniforms.lineWidth, lineWidth);
      gl.uniform1f(uniforms.glow, glow);
      gl.uniform1f(uniforms.isHorizontal, scanDirection === 'horizontal' ? 1 : 0);
      gl.uniform1f(uniforms.colorSpread, colorSpread);
      gl.uniform1f(uniforms.vignette, vignette);
      gl.uniform1f(uniforms.mouseInteraction, mouseInteraction ? 1 : 0);
      gl.uniform1f(uniforms.mouseMode, mouseMode === 'attract' ? 1 : 0);
      gl.uniform2f(uniforms.mouse, pointer.x, pointer.y);
      gl.uniform1f(uniforms.mouseActive, pointer.active);
      gl.uniform1f(uniforms.mouseRadius, mouseRadius);
      gl.uniform1f(uniforms.mouseStrength, mouseStrength);

      const pingData = new Float32Array(16);
      for (let i = 0; i < 4; i++) {
        pingData[i * 4] = pings[i].x;
        pingData[i * 4 + 1] = pings[i].y;
        pingData[i * 4 + 2] = pings[i].startTime;
        pingData[i * 4 + 3] = pings[i].active;
      }
      gl.uniform4fv(uniforms.pings, pingData);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (nowMs: number) => {
      if (document.hidden || contextLost) return;
      if (nowMs - lastFrameMs >= frameIntervalMs) {
        lastFrameMs = nowMs;
        drawFrame(nowMs);
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!reducedMotion && !contextLost) {
        lastFrameMs = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      window.cancelAnimationFrame(rafId);
    };

    const onContextRestored = () => {
      contextLost = false;
      resize();
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    drawFrame(startTimeMs);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerRelease, { passive: true });
    window.addEventListener('pointercancel', onPointerRelease, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerRelease);
      window.removeEventListener('pointercancel', onPointerRelease);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      gl.deleteBuffer(posBuffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [
    color1,
    color2,
    color3,
    lightMode,
    opacity,
    brightness,
    speed,
    sweepSpeed,
    sweepWidth,
    trail,
    scale,
    frequency,
    ripple,
    bandDensity,
    lineWidth,
    glow,
    scanDirection,
    colorSpread,
    vignette,
    mouseInteraction,
    mouseMode,
    mouseRadius,
    mouseStrength,
    clickEffect,
    dpr,
  ]);

  return <canvas ref={canvasRef} className="scanner-canvas" aria-hidden="true" />;
});
