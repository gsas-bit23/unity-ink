"use client";

import React, { useEffect, useRef } from "react";

interface StarParticle {
  x: number;
  y: number;
  kind: "dot" | "sparkle";
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  lavender: boolean;
}

const PARTICLE_COUNT = 66;

function createParticles(width: number, height: number): StarParticle[] {
  const particles: StarParticle[] = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const isSparkle = i < 12;
    const isMidDot = !isSparkle && i < 32;

    if (isSparkle) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        kind: "sparkle",
        radius: 3.4 + Math.random() * 2.8,
        speedY: 11 + Math.random() * 10,
        driftAmp: 2.5 + Math.random() * 4,
        driftFreq: 0.25 + Math.random() * 0.35,
        baseAlpha: 0.36 + Math.random() * 0.42,
        twinkleSpeed: 0.9 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        lavender: Math.random() < 0.65,
      });
    } else if (isMidDot) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        kind: "dot",
        radius: 1.0 + Math.random() * 0.55,
        speedY: 8.5 + Math.random() * 6.5,
        driftAmp: 1.2 + Math.random() * 2.4,
        driftFreq: 0.2 + Math.random() * 0.3,
        baseAlpha: 0.28 + Math.random() * 0.34,
        twinkleSpeed: 0.6 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        lavender: Math.random() < 0.45,
      });
    } else {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        kind: "dot",
        radius: 0.55 + Math.random() * 0.5,
        speedY: 4 + Math.random() * 4.5,
        driftAmp: 0.6 + Math.random() * 1.2,
        driftFreq: 0.15 + Math.random() * 0.25,
        baseAlpha: 0.16 + Math.random() * 0.26,
        twinkleSpeed: 0.45 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        lavender: Math.random() < 0.3,
      });
    }
  }

  return particles;
}

function rgbaColor(lavender: boolean, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha)).toFixed(3);
  return lavender ? `rgba(201, 175, 255, ${a})` : `rgba(252, 250, 255, ${a})`;
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  arm: number,
  alpha: number,
  lavender: boolean
) {
  // Subtle halo
  ctx.beginPath();
  ctx.arc(x, y, arm * 0.85, 0, Math.PI * 2);
  ctx.fillStyle = rgbaColor(true, alpha * 0.14);
  ctx.fill();

  // Delicate 4-point star silhouette
  const inner = arm * 0.19;
  ctx.beginPath();
  ctx.moveTo(x, y - arm);
  ctx.quadraticCurveTo(x + inner * 0.45, y - inner * 0.45, x + arm, y);
  ctx.quadraticCurveTo(x + inner * 0.45, y + inner * 0.45, x, y + arm);
  ctx.quadraticCurveTo(x - inner * 0.45, y + inner * 0.45, x - arm, y);
  ctx.quadraticCurveTo(x - inner * 0.45, y - inner * 0.45, x, y - arm);
  ctx.closePath();
  ctx.fillStyle = rgbaColor(lavender, alpha);
  ctx.fill();

  // Crisp bright pinpoint center
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.65, arm * 0.16), 0, Math.PI * 2);
  ctx.fillStyle = rgbaColor(false, Math.min(1, alpha * 1.15));
  ctx.fill();
}

export function AmbientStarfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = createParticles(width, height);
    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const resize = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.floor(nextWidth * dpr));
      canvas.height = Math.max(1, Math.floor(nextHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (width > 0 && height > 0) {
        const sx = nextWidth / width;
        const sy = nextHeight / height;
        for (const p of particles) {
          p.x *= sx;
          p.y *= sy;
        }
      } else {
        particles = createParticles(nextWidth, nextHeight);
      }

      width = nextWidth;
      height = nextHeight;

      if (reducedMotion) {
        renderFrame(0, false);
      }
    };

    const renderFrame = (dt: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (animate) {
          p.y -= p.speedY * dt;
          if (p.y < -14) {
            p.y = height + 10 + Math.random() * 14;
            p.x = Math.random() * width;
          }
        }

        const swayX = animate
          ? p.x + Math.sin(elapsed * p.driftFreq + p.phase) * p.driftAmp
          : p.x;
        const twinkle = animate
          ? 0.56 + 0.44 * Math.sin(elapsed * p.twinkleSpeed + p.phase)
          : 0.78;
        const alpha = p.baseAlpha * twinkle;

        if (p.kind === "sparkle") {
          drawFourPointSparkle(ctx, swayX, p.y, p.radius, alpha, p.lavender);
        } else {
          if (p.radius >= 1.1) {
            ctx.beginPath();
            ctx.arc(swayX, p.y, p.radius * 2.1, 0, Math.PI * 2);
            ctx.fillStyle = rgbaColor(p.lavender, alpha * 0.14);
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(swayX, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = rgbaColor(p.lavender, alpha);
          ctx.fill();
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      renderFrame(dt, true);
      rafId = window.requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const startOrStatic = () => {
      stopLoop();
      if (reducedMotion) {
        renderFrame(0, false);
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      startOrStatic();
    };

    resize();
    startOrStatic();

    window.addEventListener("resize", resize);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      stopLoop();
      window.removeEventListener("resize", resize);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
