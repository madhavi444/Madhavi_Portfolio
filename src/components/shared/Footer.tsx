'use client';

import React, { useState, useEffect, useRef } from 'react';
import AnimatedLink from '@/components/ui/AnimateLink';
import Magnetic from '@/components/ui/Magnetic';
import { FaArrowUp, FaArrowRight } from 'react-icons/fa';
import { useHandleLinkClick } from '@/lib/navigation';
import { useLenis } from '@/components/providers/SmoothScrollProvider';
import { site, socialList, navLinks } from '@/lib/site';
import Lenis from 'lenis';

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  hot: boolean;
};

/**
 * Interactive "string" divider:
 * - 3 glowing strings (one bold main + two thin) that gently flow on their own
 * - a bright bead with a comet tail travels along the string
 * - move the cursor (or drag a finger) across it: it vibrates, glows and throws sparks
 * Pure canvas, no extra libraries. Pauses when off-screen. Static line if reduced motion is on.
 */
const StringWave = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const accent =
      getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() ||
      '#ff4d2e';

    let w = 0;
    let h = 0;
    let n = 0;
    let y: number[] = [];
    let v: number[] = [];
    let raf = 0;
    let running = false;
    let glow = 0;
    const sparks: Spark[] = [];
    const mouse = { x: -9999, y: 0, px: -9999, py: 0, active: false };

    // Gentle self-moving ripple so the string feels alive even without hover
    const idle = (i: number, t: number) => {
      if (reduced || n < 2) return 0;
      const edge = Math.sin((Math.PI * i) / (n - 1));
      return (Math.sin(i * 0.22 + t * 0.0025) * 2.6 + Math.sin(i * 0.09 - t * 0.0017) * 2) * edge;
    };

    const drawCurve = (
      t: number,
      offset: number,
      scale: number,
      width: number,
      alpha: number,
      stroke: string | CanvasGradient,
      blur: number,
    ) => {
      const cy = h / 2 + offset;
      const step = w / (n - 1);
      const py = (i: number) => cy + (y[i] + idle(i, t)) * scale;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.shadowColor = accent;
      ctx.shadowBlur = blur;
      ctx.beginPath();
      ctx.moveTo(0, py(0));
      for (let i = 1; i < n - 1; i++) {
        const xc = (i * step + (i + 1) * step) / 2;
        const yc = (py(i) + py(i + 1)) / 2;
        ctx.quadraticCurveTo(i * step, py(i), xc, yc);
      }
      ctx.lineTo(w, py(n - 1));
      ctx.stroke();
      ctx.restore();
    };

    const yAtX = (x: number, t: number) => {
      const step = w / (n - 1);
      const f = Math.max(0, Math.min(n - 1.001, x / step));
      const i = Math.floor(f);
      const k = f - i;
      const a = y[i] + idle(i, t);
      const b = y[i + 1] + idle(i + 1, t);
      return h / 2 + a + (b - a) * k;
    };

    const glowDot = (x: number, yy: number, r: number, alpha: number, color: string) => {
      const g = ctx.createRadialGradient(x, yy, 0, x, yy, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, yy, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const draw = (t: number) => {
      if (n < 2) return;
      ctx.clearRect(0, 0, w, h);

      const mainGrad = ctx.createLinearGradient(0, 0, w, 0);
      mainGrad.addColorStop(0, 'rgba(255,255,255,0)');
      mainGrad.addColorStop(0.3, accent);
      mainGrad.addColorStop(1, accent);

      const thinGrad = ctx.createLinearGradient(0, 0, w, 0);
      thinGrad.addColorStop(0, 'rgba(255,255,255,0)');
      thinGrad.addColorStop(0.5, 'rgba(255,255,255,0.85)');
      thinGrad.addColorStop(1, 'rgba(255,255,255,0.35)');

      // two thin strings + one bold main string
      drawCurve(t, -9, 0.5, 1, 0.4, thinGrad, 0);
      drawCurve(t, 9, 0.5, 1, 0.4, thinGrad, 0);
      drawCurve(t, 0, 1, 2.2, 1, mainGrad, 12 + glow * 14);

      if (reduced) return;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // hover halo
      if (glow > 0.01) {
        glowDot(mouse.x, h / 2, 80, 0.22 * glow, accent);
      }

      // comet bead travelling along the string
      const head = ((t * 0.00035) % 1) * w;
      for (let k = 0; k < 7; k++) {
        const bx = head - k * 11;
        if (bx < 0) continue;
        const by = yAtX(bx, t);
        const fade = 1 - k / 7;
        glowDot(bx, by, 16 * fade + 3, 0.55 * fade, accent);
        if (k === 0) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.99;
        s.life -= 1;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const p = s.life / s.max;
        glowDot(s.x, s.y, 2 + 5 * p, 0.9 * p, s.hot ? '#ffffff' : accent);
      }

      ctx.restore();
    };

    const tick = (t: number) => {
      const step = w / (n - 1);
      const cy = h / 2;
      const limit = h / 2 - 16;

      // mouse speed -> sparks
      if (mouse.active) {
        const speed = Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py);
        if (speed > 6 && Math.abs(mouse.y - cy) < 34 && sparks.length < 120) {
          const count = Math.min(3, Math.floor(speed / 10) + 1);
          for (let k = 0; k < count; k++) {
            sparks.push({
              x: mouse.x,
              y: yAtX(mouse.x, t),
              vx: (Math.random() - 0.5) * 2.4,
              vy: -Math.random() * 2.2 - 0.3,
              life: 38 + Math.random() * 26,
              max: 64,
              hot: Math.random() < 0.35,
            });
          }
        }
        mouse.px = mouse.x;
        mouse.py = mouse.y;
      }
      glow += ((mouse.active ? 1 : 0) - glow) * 0.08;

      for (let i = 1; i < n - 1; i++) {
        let f = -y[i] * 0.02 + (y[i - 1] + y[i + 1] - 2 * y[i]) * 0.3;
        if (mouse.active) {
          const dx = Math.abs(i * step - mouse.x);
          if (dx < 70) {
            const fall = 1 - dx / 70;
            f += (mouse.y - cy - y[i]) * 0.08 * fall;
          }
        }
        v[i] = (v[i] + f) * 0.94;
      }
      for (let i = 1; i < n - 1; i++) {
        y[i] = Math.max(-limit, Math.min(limit, y[i] + v[i]));
      }

      draw(t);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = r.width;
      h = r.height;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      n = Math.max(24, Math.floor(w / 10));
      y = new Array(n).fill(0);
      v = new Array(n).fill(0);
      draw(0);
    };

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (!mouse.active) {
        mouse.px = mouse.x;
        mouse.py = mouse.y;
      }
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let io: IntersectionObserver | undefined;
    if (!reduced) {
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerleave', onLeave);
      wrap.addEventListener('pointerup', onLeave);
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) start();
          else stop();
        },
        { threshold: 0 },
      );
      io.observe(wrap);
    }

    return () => {
      stop();
      ro.disconnect();
      io?.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointerup', onLeave);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative h-24 md:h-28 flex-1 cursor-crosshair"
      style={{ touchAction: 'pan-y' }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

const Footer = () => {
  const [currentTime, setCurrentTime] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const lenisRef = useLenis() as React.RefObject<Lenis | null> | null;

  useEffect(() => {
    setIsMounted(true);
    let interval: NodeJS.Timeout | number | undefined;

    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: site.timeZone,
      });
      setCurrentTime(timeString);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          updateTime();
          interval = setInterval(updateTime, 30000);
        } else {
          if (interval) {
            clearInterval(interval);
            interval = undefined;
          }
        }
      },
      { threshold: 0 },
    );

    if (footerRef.current) observer.observe(footerRef.current);
    return () => {
      observer.disconnect();
      if (interval) clearInterval(interval);
    };
  }, []);

  const handleLinkClick = useHandleLinkClick();
  const links = navLinks.filter((l) => !('menuOnly' in l && l.menuOnly));

  const scrollToTop = () => {
    const lenis = lenisRef?.current ?? window.__lenis;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer
      ref={footerRef}
      className="relative z-30 bg-ink border-t border-border-subtle px-6 sm:px-8 md:px-12 py-12 md:py-16"
    >
      <div className="max-w-7xl mx-auto">
        <p
          aria-hidden="true"
          className="mb-2 md:mb-4 select-none font-display font-semibold tracking-[-0.06em] leading-[0.95] whitespace-nowrap text-[clamp(1.4rem,9.8vw,10.2rem)] text-light/90"
        >
          Madhavi <span className="serif-accent text-accent">Kshirsagar</span>
        </p>

        {/* Interactive divider: living string, spinning star and email button (no text) */}
        <div className="mb-10 md:mb-14 flex items-center gap-3 md:gap-6">
          <StringWave />

          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            fill="none"
            className="w-9 h-9 md:w-14 md:h-14 text-accent shrink-0 animate-spin motion-reduce:animate-none"
            style={{ animationDuration: '14s' }}
          >
            <path
              d="M24 2v44M2 24h44M8.4 8.4l31.2 31.2M39.6 8.4L8.4 39.6"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          <Magnetic strength={0.4}>
            <a
              href={`mailto:${site.email}`}
              aria-label={`Email ${site.email}`}
              className="group relative flex items-center justify-center w-14 h-14 md:w-20 md:h-20 rounded-full bg-accent text-ink shadow-[0_0_40px_-6px_rgba(255,77,46,0.6)] transition-transform duration-300 hover:scale-110"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-accent/60 animate-ping motion-reduce:animate-none"
                style={{ animationDuration: '2.6s' }}
              />
              <FaArrowRight className="relative w-5 h-5 md:w-7 md:h-7 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
            </a>
          </Magnetic>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-12 mb-10 md:mb-12">
          <div>
            <h3 className="text-light/90 text-base sm:text-lg font-sans tracking-wide font-semibold mb-4 md:mb-6">
              Menu
            </h3>
            <ul className="flex flex-col gap-1 sm:gap-3 text-gray-soft text-xs sm:text-sm font-sans font-medium uppercase tracking-wide">
              {links.map((link) => (
                <AnimatedLink key={link.href}>
                  <a
                    href={link.href}
                    className="[@media(pointer:coarse)]:!h-11"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(link.href);
                    }}
                  >
                    {link.name}
                  </a>
                </AnimatedLink>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-light/90 text-base sm:text-lg font-sans tracking-wide font-semibold mb-4 md:mb-6">
              Socials
            </h3>
            <ul className="flex flex-col gap-1 sm:gap-3 text-gray-soft text-xs sm:text-sm font-sans font-medium uppercase tracking-wide">
              {socialList.map((s) => (
                <AnimatedLink key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="[@media(pointer:coarse)]:!h-11"
                  >
                    {s.label}
                  </a>
                </AnimatedLink>
              ))}
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1 mt-6 md:mt-0">
            <h3 className="text-light/90 text-base sm:text-lg font-sans tracking-wide font-semibold mb-2 md:mb-6">
              Local Time
            </h3>
            <p className="text-gray-soft text-sm sm:text-base font-sans font-medium tracking-wide">
              {isMounted && currentTime
                ? `${currentTime} ${site.timeZoneLabel}`
                : 'Checking the time...'}
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <Magnetic strength={0.4}>
            <button
              onClick={scrollToTop}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-elevated-dark border border-border-subtler flex items-center justify-center text-gray-soft hover:text-accent hover:border-accent hover:bg-accent/10 transition-all duration-300 group"
              aria-label="Scroll to top"
            >
              <FaArrowUp className="w-4 h-4 sm:w-5 sm:h-5 transform group-hover:-translate-y-1 transition-transform duration-300" />
            </button>
          </Magnetic>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
