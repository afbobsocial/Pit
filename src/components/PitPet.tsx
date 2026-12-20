"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  type PetReactionType,
  playCelebrate,
  playPoke,
  playShuffle,
  playTickle,
  playWake,
} from "@/lib/petAudio";
import { MinusIcon, SoundOffIcon, SoundOnIcon } from "./Icons";

const POKE_QUIPS = ["boing", "squish", "ooh", "copy one", "hey!", "bloop"];
const TICKLE_QUIPS = ["heehee", "stoppp", "hehe", "tickles!", "wiggly"];

function drawFallbackBlob(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  state: {
    hop: number;
    wobble: number;
    squint: number;
    eyeX: number;
    eyeY: number;
    blush: number;
  },
  reduce: boolean
) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2 + (reduce ? 0 : Math.sin(t * 2.2) * 4) - state.hop * 16;
  const r = Math.min(w, h) * 0.34;
  const sx = 1 + state.wobble * 0.08 * Math.sin(t * 18) - state.hop * 0.1;
  const sy = 1 - state.wobble * 0.08 * Math.sin(t * 18) + state.hop * 0.12;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);

  // Outer soft glow on tickle
  if (state.blush > 0.02) {
    const grad = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.35);
    grad.addColorStop(0, `rgba(255, 88, 227, ${0.28 * state.blush})`);
    grad.addColorStop(1, "rgba(255, 88, 227, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic blob outline
  const pts = 48;
  ctx.beginPath();
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wave = reduce
      ? 0
      : Math.sin(a * 3 + t * 2.6) * (0.045 + state.wobble * 0.09) +
        Math.cos(a * 5 - t * 1.9) * (0.025 + state.wobble * 0.05);
    const rr = r * (1 + wave);
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const bodyGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.1);
  bodyGrad.addColorStop(0, "#ffff94");
  bodyGrad.addColorStop(0.55, "#fcff40");
  bodyGrad.addColorStop(1, "#b48bff");
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Eyes
  const ex = state.eyeX * r * 0.16;
  const ey = -r * 0.08 + state.eyeY * r * 0.14;
  const eyeGap = r * 0.3;
  const eyeH = Math.max(2, r * 0.16 * (1 - state.squint * 0.72));

  ctx.fillStyle = "#070024";
  [-eyeGap, eyeGap].forEach((ox) => {
    ctx.beginPath();
    ctx.ellipse(ex + ox, ey, r * 0.11, eyeH, 0, 0, Math.PI * 2);
    ctx.fill();
    if (state.squint < 0.5) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex + ox - r * 0.03, ey - eyeH * 0.32, r * 0.035, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#070024";
    }
  });

  ctx.restore();
}

export function PitPet() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [muted, setMuted] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [quip, setQuip] = useState<string | null>(null);
  const [tickling, setTickling] = useState(false);

  // Tuck into a compact top-right pill by default on narrow mobile screens
  // so it never blocks row Copy/+ buttons or hero cues until tapped open.
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setMinimized(true);
    }
  }, []);

  const mutedRef = useRef(muted);
  const minimizedRef = useRef(minimized);
  const quipTimerRef = useRef<number | null>(null);
  const tickleTimeoutRef = useRef<number | null>(null);
  const quipIndexRef = useRef(0);

  // Shared live animation state for both Three.js & 2D fallback
  const physRef = useRef({
    targetEyeX: 0,
    targetEyeY: 0,
    eyeX: 0,
    eyeY: 0,
    wobble: 0,
    hopVel: 0,
    hopY: 0,
    spinVel: 0,
    spinY: 0,
    tiltVel: 0,
    tiltZ: 0,
    squint: 0,
    blush: 0,
    doubleHopAt: 0,
    blinkUntil: 0,
    nextBlinkAt: 3200,
    tickleDist: 0,
    lastPointerX: null as number | null,
    lastPointerY: null as number | null,
    lastQuipAt: 0,
  });

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    minimizedRef.current = minimized;
  }, [minimized]);

  const showQuip = useCallback((text: string, force = false) => {
    const now = Date.now();
    if (!force && now - physRef.current.lastQuipAt < 750) return;
    physRef.current.lastQuipAt = now;
    setQuip(text);
    if (quipTimerRef.current) window.clearTimeout(quipTimerRef.current);
    quipTimerRef.current = window.setTimeout(() => setQuip(null), 1550);
  }, []);

  const triggerPoke = useCallback(() => {
    const p = physRef.current;
    p.hopVel = Math.max(p.hopVel, 4.6);
    p.wobble = Math.min(1.6, p.wobble + 0.95);
    p.spinVel = (Math.random() > 0.5 ? 1 : -1) * 5.2;
    p.squint = 0.85;
    p.blush = Math.max(p.blush, 0.7);
    playPoke(mutedRef.current);
    const label = POKE_QUIPS[quipIndexRef.current % POKE_QUIPS.length];
    quipIndexRef.current += 1;
    showQuip(label, true);
  }, [showQuip]);

  const triggerTickle = useCallback(() => {
    const p = physRef.current;
    p.wobble = Math.min(1.8, p.wobble + 0.55);
    p.squint = 1.0;
    p.blush = 1.0;
    p.tiltVel += (Math.random() - 0.5) * 4.5;
    setTickling(true);
    if (tickleTimeoutRef.current) window.clearTimeout(tickleTimeoutRef.current);
    tickleTimeoutRef.current = window.setTimeout(() => setTickling(false), 380);
    playTickle(mutedRef.current);
    const label = TICKLE_QUIPS[quipIndexRef.current % TICKLE_QUIPS.length];
    quipIndexRef.current += 1;
    showQuip(label);
  }, [showQuip]);

  // Listen to global prompt copy / shuffle events
  useEffect(() => {
    const onReact = (e: Event) => {
      if (minimizedRef.current) return;
      const detail = (e as CustomEvent<{ type: PetReactionType }>).detail;
      const p = physRef.current;
      if (detail?.type === "copy") {
        p.hopVel = 4.4;
        p.doubleHopAt = performance.now() + 260;
        p.spinVel = 6.2;
        p.wobble = 1.25;
        p.blush = 1.0;
        p.squint = 0.9;
        playCelebrate(mutedRef.current);
        showQuip("nice grab", true);
      } else if (detail?.type === "shuffle") {
        p.hopVel = 3.8;
        p.tiltVel = 5.4;
        p.wobble = 1.0;
        p.squint = 0.35;
        playShuffle(mutedRef.current);
        showQuip("try this", true);
      }
    };
    window.addEventListener("pit:pet-react", onReact);
    return () => window.removeEventListener("pit:pet-react", onReact);
  }, [showQuip]);

  // Global cursor eye tracking
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / Math.max(window.innerWidth * 0.45, 220);
      const dy = (e.clientY - cy) / Math.max(window.innerHeight * 0.45, 220);
      physRef.current.targetEyeX = Math.max(-1, Math.min(1, dx));
      physRef.current.targetEyeY = Math.max(-1, Math.min(1, dy));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  // Main 3D renderer (with graceful 2D canvas fallback)
  useEffect(() => {
    if (minimized) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let disposed = false;
    let lastTime = performance.now();

    const stepPhysics = (now: number, dt: number) => {
      const p = physRef.current;

      // Double hop trigger for celebrate
      if (p.doubleHopAt > 0 && now >= p.doubleHopAt) {
        p.hopVel = 3.6;
        p.doubleHopAt = 0;
      }

      // Smooth eye follow
      const eyeLerp = Math.min(1, dt * 8);
      p.eyeX += (p.targetEyeX - p.eyeX) * eyeLerp;
      p.eyeY += (p.targetEyeY - p.eyeY) * eyeLerp;

      // Natural blinking
      if (!reduce && now >= p.nextBlinkAt) {
        p.blinkUntil = now + 130;
        p.nextBlinkAt = now + 3200 + Math.random() * 2400;
      }

      // Hop spring physics
      p.hopVel -= 22 * dt;
      p.hopY += p.hopVel * dt;
      if (p.hopY < 0) {
        p.hopY = 0;
        if (p.hopVel < -1.2) {
          p.hopVel = -p.hopVel * 0.34;
          p.wobble = Math.min(1.5, p.wobble + 0.25);
        } else {
          p.hopVel = 0;
        }
      }

      // Spin & tilt spring back to 0
      p.spinY += p.spinVel * dt;
      p.spinVel += -p.spinY * 26 * dt;
      p.spinVel *= Math.exp(-6.5 * dt);

      p.tiltZ += p.tiltVel * dt;
      p.tiltVel += -p.tiltZ * 30 * dt;
      p.tiltVel *= Math.exp(-7 * dt);

      // Decay wobble, squint, blush
      p.wobble *= Math.exp(-2.8 * dt);
      p.squint *= Math.exp(-3.4 * dt);
      p.blush *= Math.exp(-2.2 * dt);

      return now < p.blinkUntil ? Math.max(p.squint, 0.95) : p.squint;
    };

    // Try WebGL Three.js first
    let cleanup: (() => void) | null = null;
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
      camera.position.set(0, 0.08, 4.35);

      // Lighting tailored to indigo + acid-yellow gelatin aesthetic
      const ambient = new THREE.AmbientLight(0x3b2a7d, 1.35);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
      keyLight.position.set(2.8, 3.6, 4.0);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xb27bff, 2.1);
      rimLight.position.set(-3.2, 1.2, -2.2);
      scene.add(rimLight);

      const blushLight = new THREE.PointLight(0xff58e3, 0, 5);
      blushLight.position.set(0, -0.35, 1.85);
      scene.add(blushLight);

      // Root group for bobbing, hop, spin, tilt
      const root = new THREE.Group();
      scene.add(root);

      // Smooth squishy gelatin blob geometry (SphereGeometry gives indexed shared vertices for glossy smooth shading)
      const geo = new THREE.SphereGeometry(1.0, 40, 32);
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const basePositions = new Float32Array(posAttr.array.length);
      basePositions.set(posAttr.array as Float32Array);

      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#fcff40"),
        emissive: new THREE.Color("#3b3400"),
        emissiveIntensity: 0.2,
        roughness: 0.18,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
      });

      const blobMesh = new THREE.Mesh(geo, mat);
      root.add(blobMesh);

      // Expressive 3D eyes group
      const eyesGroup = new THREE.Group();
      root.add(eyesGroup);

      const eyeGeo = new THREE.SphereGeometry(0.145, 20, 20);
      const eyeMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#070024"),
        roughness: 0.12,
        clearcoat: 1.0,
      });
      const glintGeo = new THREE.SphereGeometry(0.044, 12, 12);
      const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      const makeEye = (xOffset: number) => {
        const g = new THREE.Group();
        const ball = new THREE.Mesh(eyeGeo, eyeMat);
        ball.scale.set(0.95, 1.15, 0.72);
        const glint = new THREE.Mesh(glintGeo, glintMat);
        glint.position.set(-0.042, 0.055, 0.092);
        g.add(ball);
        g.add(glint);
        g.position.set(xOffset, 0.14, 0.96);
        return g;
      };

      const leftEye = makeEye(-0.31);
      const rightEye = makeEye(0.31);
      eyesGroup.add(leftEye, rightEye);

      // Blush cheeks
      const cheekGeo = new THREE.SphereGeometry(0.12, 12, 12);
      const cheekMat = new THREE.MeshBasicMaterial({
        color: 0xff58e3,
        transparent: true,
        opacity: 0,
      });
      const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
      leftCheek.scale.set(1.3, 0.65, 0.35);
      leftCheek.position.set(-0.48, -0.06, 0.87);
      const rightCheek = leftCheek.clone();
      rightCheek.position.x = 0.48;
      eyesGroup.add(leftCheek, rightCheek);

      const resize = () => {
        const size = canvas.clientWidth || 156;
        renderer.setSize(size, size, false);
        camera.aspect = 1;
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener("resize", resize);

      const baseEmissive = new THREE.Color("#3b3400");
      const happyEmissive = new THREE.Color("#5a324e");
      const tempColor = new THREE.Color();

      const animate = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const t = now * 0.001;
        const p = physRef.current;

        const effectiveSquint = stepPhysics(now, dt);

        // Organic smooth vertex displacement
        const arr = posAttr.array as Float32Array;
        const amp = reduce ? 0.015 : 0.055 + p.wobble * 0.11;
        const freq = 2.15 + p.wobble * 1.4;
        for (let i = 0; i < arr.length; i += 3) {
          const bx = basePositions[i];
          const by = basePositions[i + 1];
          const bz = basePositions[i + 2];
          const wave =
            Math.sin(bx * freq + t * 2.1) *
              Math.cos(by * freq + t * 1.7) *
              Math.sin(bz * freq + t * 1.5) *
              amp +
            (reduce ? 0 : Math.sin(by * 3.4 + t * 3.2) * 0.018 * (1 + p.wobble));
          const scale = 1 + wave;
          arr[i] = bx * scale;
          arr[i + 1] = by * scale;
          arr[i + 2] = bz * scale;
        }
        posAttr.needsUpdate = true;
        geo.computeVertexNormals();

        // Bobbing + hop + squash & stretch
        const idleBob = reduce ? 0 : Math.sin(t * 2.2) * 0.08;
        const breath = reduce ? 0 : Math.sin(t * 2.2 - 0.5) * 0.032;
        root.position.y = idleBob + p.hopY * 0.42;
        root.rotation.y = p.spinY + p.eyeX * 0.24;
        root.rotation.x = p.eyeY * 0.18;
        root.rotation.z = p.tiltZ + (reduce ? 0 : Math.sin(t * 1.3) * 0.045);

        const stretch = 1 + breath + p.hopVel * 0.025 + p.wobble * 0.06 * Math.sin(t * 20);
        const squash = 1 / Math.sqrt(Math.max(0.75, stretch));
        blobMesh.scale.set(squash, stretch, squash);

        // Eyes follow cursor + squint when tickled/blinking
        eyesGroup.position.set(p.eyeX * 0.13, -p.eyeY * 0.11, 0.04);
        const eyeScaleY = Math.max(0.22, 1 - effectiveSquint * 0.78);
        leftEye.scale.set(1, eyeScaleY, 1);
        rightEye.scale.set(1, eyeScaleY, 1);

        // Subtle pink blush & emissive shift on tickle/happy
        cheekMat.opacity = p.blush * 0.58;
        blushLight.intensity = p.blush * 2.4;
        tempColor.copy(baseEmissive).lerp(happyEmissive, p.blush * 0.45);
        mat.emissive.copy(tempColor);

        renderer.render(scene, camera);
        raf = requestAnimationFrame(animate);
      };

      raf = requestAnimationFrame(animate);

      cleanup = () => {
        window.removeEventListener("resize", resize);
        geo.dispose();
        mat.dispose();
        eyeGeo.dispose();
        eyeMat.dispose();
        glintGeo.dispose();
        glintMat.dispose();
        cheekGeo.dispose();
        cheekMat.dispose();
        renderer.dispose();
      };
    } catch {
      // Graceful 2D Canvas fallback when WebGL is unavailable
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const resize2d = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const size = canvas.clientWidth || 156;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize2d();
      window.addEventListener("resize", resize2d);

      const animate2d = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const effectiveSquint = stepPhysics(now, dt);
        const p = physRef.current;
        const size = canvas.clientWidth || 156;
        drawFallbackBlob(
          ctx,
          size,
          size,
          now * 0.001,
          {
            hop: p.hopY,
            wobble: p.wobble,
            squint: effectiveSquint,
            eyeX: p.eyeX,
            eyeY: p.eyeY,
            blush: p.blush,
          },
          reduce
        );
        raf = requestAnimationFrame(animate2d);
      };
      raf = requestAnimationFrame(animate2d);
      cleanup = () => {
        window.removeEventListener("resize", resize2d);
      };
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (cleanup) cleanup();
    };
  }, [minimized]);

  useEffect(() => {
    return () => {
      if (quipTimerRef.current) window.clearTimeout(quipTimerRef.current);
      if (tickleTimeoutRef.current) window.clearTimeout(tickleTimeoutRef.current);
    };
  }, []);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = physRef.current;
    if (p.lastPointerX !== null && p.lastPointerY !== null) {
      const dist = Math.hypot(
        e.clientX - p.lastPointerX,
        e.clientY - p.lastPointerY
      );
      p.tickleDist += dist;
      if (p.tickleDist > 42) {
        p.tickleDist = 0;
        triggerTickle();
      }
    }
    p.lastPointerX = e.clientX;
    p.lastPointerY = e.clientY;
  };

  const handleCanvasPointerLeave = () => {
    physRef.current.lastPointerX = null;
    physRef.current.lastPointerY = null;
    physRef.current.tickleDist = 0;
  };

  if (minimized) {
    return (
      <div className="fixed right-3 top-[11px] z-[55] lg:bottom-5 lg:right-5 lg:top-auto">
        <button
          type="button"
          onClick={() => {
            setMinimized(false);
            playWake(mutedRef.current);
            window.setTimeout(() => showQuip("i'm back", true), 80);
          }}
          className="pit-press inline-flex min-h-[34px] cursor-pointer items-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-dock)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--yellow)] backdrop-blur-md hover:border-[var(--yellow)] lg:px-3.5 lg:text-[11px]"
          style={{ boxShadow: "0 10px 26px -10px rgba(0, 0, 0, 0.72)" }}
        >
          <span
            className="h-2 w-2 rounded-full bg-[var(--yellow)] lg:h-2.5 lg:w-2.5"
            aria-hidden="true"
          />
          <span>Pet</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      ref={containerRef}
      aria-label="Interactive blob pet"
      className="fixed right-3 top-[60px] z-[48] flex flex-col items-center lg:bottom-5 lg:right-5 lg:top-auto lg:z-[45]"
    >
      {/* Floating reaction blip */}
      <div className="pointer-events-none mb-0.5 flex h-6 items-end justify-center max-lg:order-3 max-lg:mt-1 max-lg:mb-0">
        {quip && (
          <span
            className="pit-toast rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-dock)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--yellow)] backdrop-blur-md"
            aria-live="polite"
          >
            {quip}
          </span>
        )}
      </div>

      {/* 3D floating blob canvas (transparent, no box) */}
      <canvas
        ref={canvasRef}
        role="button"
        tabIndex={0}
        aria-label="Squishy yellow blob pet — hover or rub to tickle, click or press Enter to poke"
        onClick={triggerPoke}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerPoke();
          }
        }}
        onPointerMove={handleCanvasPointerMove}
        onPointerLeave={handleCanvasPointerLeave}
        className={`h-[92px] w-[92px] cursor-grab touch-none rounded-full focus-visible:outline-2 focus-visible:outline-[var(--yellow)] max-lg:order-1 lg:h-[156px] lg:w-[156px] ${
          tickling ? "cursor-grabbing" : ""
        }`}
      />

      {/* Quiet control pill */}
      <div
        className="mt-0.5 flex items-center gap-0.5 rounded-full border border-[var(--hairline-subtle)] bg-[var(--surface-dock)] p-1 backdrop-blur-md max-lg:order-2"
        style={{ boxShadow: "0 10px 24px -10px rgba(0, 0, 0, 0.72)" }}
      >
        <button
          type="button"
          onClick={() => {
            const next = !muted;
            setMuted(next);
            if (!next) playWake(false);
          }}
          aria-pressed={!muted}
          aria-label={muted ? "Unmute pet sound" : "Mute pet sound"}
          className="pit-press inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--ink-secondary)] hover:bg-[var(--yellow-tint)] hover:text-[var(--yellow)]"
        >
          {muted ? (
            <SoundOffIcon className="h-3 w-3" />
          ) : (
            <SoundOnIcon className="h-3 w-3 text-[var(--yellow)]" />
          )}
          <span className="hidden lg:inline">{muted ? "Off" : "Sound"}</span>
        </button>

        <span
          className="h-3 w-px bg-[var(--hairline-subtle)]"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={() => {
            setMinimized(true);
            setQuip(null);
          }}
          aria-label="Hide blob pet"
          title="Hide pet"
          className="pit-press flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--yellow-tint)] hover:text-[var(--yellow)]"
        >
          <MinusIcon className="h-3 w-3" />
        </button>
      </div>
    </aside>
  );
}
