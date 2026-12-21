"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  type PetReactionType,
  playCelebrate,
  playLike,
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
  const cy = h / 2 - 4 + (reduce ? 0 : Math.sin(t * 2.2) * 3.5) - state.hop * 14;
  const r = Math.min(w, h) * 0.34;
  const sx = 1 + state.wobble * 0.08 * Math.sin(t * 18) - state.hop * 0.1;
  const sy = 1 - state.wobble * 0.08 * Math.sin(t * 18) + state.hop * 0.12;

  // Soft grounded shadow
  ctx.save();
  const shadowScale = Math.max(0.55, 1 - state.hop * 0.28);
  ctx.fillStyle = `rgba(17, 17, 19, ${0.13 * shadowScale})`;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.84, r * 0.7 * shadowScale, r * 0.14 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);

  // Organic vermilion gelatin outline
  const pts = 48;
  ctx.beginPath();
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wave = reduce
      ? 0
      : Math.sin(a * 3 + t * 2.5) * (0.045 + state.wobble * 0.09) +
        Math.cos(a * 5 - t * 1.8) * (0.025 + state.wobble * 0.05);
    const rr = r * (1 + wave);
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const bodyGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.08, 0, 0, r * 1.15);
  bodyGrad.addColorStop(0, "#ff8b52");
  bodyGrad.addColorStop(0.55, "#e84200");
  bodyGrad.addColorStop(1, "#a82800");
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Soft glossy highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.42, r * 0.22, r * 0.11, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  const ex = state.eyeX * r * 0.15;
  const ey = -r * 0.05 + state.eyeY * r * 0.13;
  const eyeGap = r * 0.29;
  const eyeH = Math.max(2, r * 0.16 * (1 - state.squint * 0.72));

  ctx.fillStyle = "#111113";
  [-eyeGap, eyeGap].forEach((ox) => {
    ctx.beginPath();
    ctx.ellipse(ex + ox, ey, r * 0.11, eyeH, 0, 0, Math.PI * 2);
    ctx.fill();
    if (state.squint < 0.5) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ex + ox - r * 0.03, ey - eyeH * 0.32, r * 0.035, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111113";
    }
  });

  ctx.restore();
}

export function PitPet({
  variant = "sidebar",
}: {
  variant?: "sidebar" | "mobile";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [muted, setMuted] = useState(false);
  const [minimized, setMinimized] = useState(variant === "mobile");
  const [quip, setQuip] = useState<string | null>(null);
  const [tickling, setTickling] = useState(false);

  const mutedRef = useRef(muted);
  const minimizedRef = useRef(minimized);
  const quipTimerRef = useRef<number | null>(null);
  const tickleTimeoutRef = useRef<number | null>(null);
  const quipIndexRef = useRef(0);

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

  useEffect(() => {
    const onReact = (e: Event) => {
      if (minimizedRef.current) return;
      const detail = (e as CustomEvent<{ type: PetReactionType }>).detail;
      const p = physRef.current;
      if (detail?.type === "copy") {
        p.hopVel = 4.4;
        p.doubleHopAt = performance.now() + 250;
        p.spinVel = 6.0;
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
      } else if (detail?.type === "like") {
        p.hopVel = 3.4;
        p.wobble = 0.85;
        p.blush = 1.0;
        p.squint = 0.85;
        playLike(mutedRef.current);
        showQuip("aww", true);
      }
    };
    window.addEventListener("pit:pet-react", onReact);
    return () => window.removeEventListener("pit:pet-react", onReact);
  }, [showQuip]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / Math.max(window.innerWidth * 0.42, 220);
      const dy = (e.clientY - cy) / Math.max(window.innerHeight * 0.42, 220);
      physRef.current.targetEyeX = Math.max(-1, Math.min(1, dx));
      physRef.current.targetEyeY = Math.max(-1, Math.min(1, dy));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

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
      if (p.doubleHopAt > 0 && now >= p.doubleHopAt) {
        p.hopVel = 3.5;
        p.doubleHopAt = 0;
      }

      const eyeLerp = Math.min(1, dt * 8);
      p.eyeX += (p.targetEyeX - p.eyeX) * eyeLerp;
      p.eyeY += (p.targetEyeY - p.eyeY) * eyeLerp;

      if (!reduce && now >= p.nextBlinkAt) {
        p.blinkUntil = now + 130;
        p.nextBlinkAt = now + 3200 + Math.random() * 2400;
      }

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

      p.spinY += p.spinVel * dt;
      p.spinVel += -p.spinY * 26 * dt;
      p.spinVel *= Math.exp(-6.5 * dt);

      p.tiltZ += p.tiltVel * dt;
      p.tiltVel += -p.tiltZ * 30 * dt;
      p.tiltVel *= Math.exp(-7 * dt);

      p.wobble *= Math.exp(-2.8 * dt);
      p.squint *= Math.exp(-3.4 * dt);
      p.blush *= Math.exp(-2.2 * dt);

      return now < p.blinkUntil ? Math.max(p.squint, 0.95) : p.squint;
    };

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

      // Studio paper lighting: bright warm key, cool lilac rim, soft sky fill
      const ambient = new THREE.AmbientLight(0xfff7f0, 0.95);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
      keyLight.position.set(2.5, 3.8, 4.2);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xc4b5fd, 1.4);
      rimLight.position.set(-3.2, 1.4, -2.0);
      scene.add(rimLight);

      const bottomBounce = new THREE.DirectionalLight(0xffedd5, 0.75);
      bottomBounce.position.set(0, -3.0, 2.0);
      scene.add(bottomBounce);

      const root = new THREE.Group();
      scene.add(root);

      const geo = new THREE.SphereGeometry(1.0, 40, 32);
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const basePositions = new Float32Array(posAttr.array.length);
      basePositions.set(posAttr.array as Float32Array);

      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#f04500"),
        emissive: new THREE.Color("#450d00"),
        emissiveIntensity: 0.16,
        roughness: 0.2,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
      });

      const blobMesh = new THREE.Mesh(geo, mat);
      root.add(blobMesh);

      const eyesGroup = new THREE.Group();
      root.add(eyesGroup);

      const eyeGeo = new THREE.SphereGeometry(0.145, 20, 20);
      const eyeMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#111113"),
        roughness: 0.1,
        clearcoat: 1.0,
      });
      const glintGeo = new THREE.SphereGeometry(0.046, 12, 12);
      const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      const makeEye = (xOffset: number) => {
        const g = new THREE.Group();
        const ball = new THREE.Mesh(eyeGeo, eyeMat);
        ball.scale.set(0.95, 1.15, 0.72);
        const glint = new THREE.Mesh(glintGeo, glintMat);
        glint.position.set(-0.042, 0.056, 0.092);
        g.add(ball);
        g.add(glint);
        g.position.set(xOffset, 0.14, 0.96);
        return g;
      };

      const leftEye = makeEye(-0.31);
      const rightEye = makeEye(0.31);
      eyesGroup.add(leftEye, rightEye);

      const cheekGeo = new THREE.SphereGeometry(0.12, 12, 12);
      const cheekMat = new THREE.MeshBasicMaterial({
        color: 0xffb3c6,
        transparent: true,
        opacity: 0,
      });
      const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
      leftCheek.scale.set(1.35, 0.65, 0.35);
      leftCheek.position.set(-0.48, -0.06, 0.87);
      const rightCheek = leftCheek.clone();
      rightCheek.position.x = 0.48;
      eyesGroup.add(leftCheek, rightCheek);

      const resize = () => {
        const size = canvas.clientWidth || 148;
        renderer.setSize(size, size, false);
        camera.aspect = 1;
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener("resize", resize);

      const baseEmissive = new THREE.Color("#450d00");
      const happyEmissive = new THREE.Color("#801e2b");
      const tempColor = new THREE.Color();

      const animate = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const t = now * 0.001;
        const p = physRef.current;

        const effectiveSquint = stepPhysics(now, dt);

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

        const idleBob = reduce ? 0 : Math.sin(t * 2.2) * 0.08;
        const breath = reduce ? 0 : Math.sin(t * 2.2 - 0.5) * 0.03;
        root.position.y = idleBob + p.hopY * 0.42;
        root.rotation.y = p.spinY + p.eyeX * 0.24;
        root.rotation.x = p.eyeY * 0.18;
        root.rotation.z = p.tiltZ + (reduce ? 0 : Math.sin(t * 1.3) * 0.045);

        const stretch = 1 + breath + p.hopVel * 0.025 + p.wobble * 0.06 * Math.sin(t * 20);
        const squash = 1 / Math.sqrt(Math.max(0.75, stretch));
        blobMesh.scale.set(squash, stretch, squash);

        eyesGroup.position.set(p.eyeX * 0.13, -p.eyeY * 0.11, 0.04);
        const eyeScaleY = Math.max(0.22, 1 - effectiveSquint * 0.78);
        leftEye.scale.set(1, eyeScaleY, 1);
        rightEye.scale.set(1, eyeScaleY, 1);

        cheekMat.opacity = p.blush * 0.72;
        tempColor.copy(baseEmissive).lerp(happyEmissive, p.blush * 0.55);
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
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const resize2d = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const size = canvas.clientWidth || 148;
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
        const size = canvas.clientWidth || 148;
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
      cleanup = () => window.removeEventListener("resize", resize2d);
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

  // Minimized pill
  if (minimized) {
    if (variant === "mobile") {
      return (
        <button
          type="button"
          onClick={() => {
            setMinimized(false);
            playWake(mutedRef.current);
            window.setTimeout(() => showQuip("i'm back", true), 80);
          }}
          className="pit-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-card)] px-3 text-[13px] font-medium text-[var(--ink-primary)] hover:border-[var(--vermilion)]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--vermilion)]" aria-hidden="true" />
          <span>Pet</span>
        </button>
      );
    }

    return (
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => {
            setMinimized(false);
            playWake(mutedRef.current);
            window.setTimeout(() => showQuip("i'm back", true), 80);
          }}
          className="pit-press inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[var(--hairline-strong)] bg-[var(--surface-card)] px-4 text-[13px] font-medium text-[var(--ink-primary)] hover:border-[var(--vermilion)]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--vermilion)]" aria-hidden="true" />
          <span>Wake pet</span>
        </button>
      </div>
    );
  }

  const canvasSize =
    variant === "mobile"
      ? "h-[96px] w-[96px]"
      : "h-[148px] w-[148px]";

  const wrapperClass =
    variant === "mobile"
      ? "fixed right-3 top-[64px] z-40 flex flex-col items-center rounded-2xl border border-[var(--hairline-subtle)] bg-[var(--surface-card)]/95 p-2 backdrop-blur-md"
      : "flex flex-col items-center rounded-2xl border border-[var(--hairline-subtle)] bg-[var(--surface-card)] px-4 py-4";

  return (
    <div
      ref={containerRef}
      className={wrapperClass}
      style={
        variant === "mobile"
          ? { boxShadow: "0 14px 32px -12px rgba(17, 17, 19, 0.22)" }
          : undefined
      }
      aria-label="Interactive blob pet"
    >
      <div className="pointer-events-none flex h-6 items-center justify-center">
        {quip ? (
          <span
            className="pit-toast rounded-full bg-[var(--ink-primary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-inverse)]"
            aria-live="polite"
          >
            {quip}
          </span>
        ) : (
          <span className="text-[12px] text-[var(--ink-muted)]">
            {variant === "mobile" ? "Tickle me" : "Tickle or poke me"}
          </span>
        )}
      </div>

      <div className="relative flex items-center justify-center">
        {/* Soft grounded shadow */}
        <span
          className="pointer-events-none absolute bottom-2 h-3.5 w-20 rounded-full blur-md"
          style={{ background: "rgba(17, 17, 19, 0.14)" }}
          aria-hidden="true"
        />
        <canvas
          ref={canvasRef}
          role="button"
          tabIndex={0}
          aria-label="Squishy vermilion blob pet — rub to tickle, click or press Enter to poke"
          onClick={triggerPoke}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              triggerPoke();
            }
          }}
          onPointerMove={handleCanvasPointerMove}
          onPointerLeave={handleCanvasPointerLeave}
          className={`${canvasSize} cursor-grab touch-none rounded-full focus-visible:outline-2 focus-visible:outline-[var(--vermilion-ink)] ${
            tickling ? "cursor-grabbing" : ""
          }`}
        />
      </div>

      <div className="mt-1 flex items-center gap-1 rounded-full border border-[var(--hairline-subtle)] bg-[var(--paper)] p-1">
        <button
          type="button"
          onClick={() => {
            const next = !muted;
            setMuted(next);
            if (!next) playWake(false);
          }}
          aria-pressed={!muted}
          aria-label={muted ? "Unmute pet sound" : "Mute pet sound"}
          className="pit-press inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-card)] hover:text-[var(--ink-primary)]"
        >
          {muted ? (
            <SoundOffIcon className="h-3.5 w-3.5" />
          ) : (
            <SoundOnIcon className="h-3.5 w-3.5 text-[var(--vermilion-ink)]" />
          )}
          <span>{muted ? "Muted" : "Sound"}</span>
        </button>

        <span className="h-3.5 w-px bg-[var(--hairline-subtle)]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => {
            setMinimized(true);
            setQuip(null);
          }}
          aria-label="Hide blob pet"
          title="Hide pet"
          className="pit-press flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--surface-card)] hover:text-[var(--ink-primary)]"
        >
          <MinusIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
