"use client";

import { useEffect, useRef, useState } from "react";
import { ACCENT } from "./data";

export const OSW = "font-[family-name:var(--font-oswald)]";
export const MUTED = "text-[var(--pf-ink)]/40";

/** Scroll reveal: fades in and slides up `y` px when the element enters the viewport. */
export function Reveal({ children, className = "", delay = 0, y = 24 }: { children: React.ReactNode; className?: string; delay?: number; y?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.classList.toggle("pf-in", e.isIntersecting);
    }, { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ transitionDelay: `${delay}ms`, ["--pf-y" as string]: `${y}px` }} className={`pf-reveal ${className}`}>{children}</div>;
}

/** Page-load entrance: fade up 10px after `delay` seconds. */
export function LoadUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <div className={`pf-load-up ${className}`} style={{ ["--d" as string]: `${delay}s` }}>{children}</div>;
}

/** Text whose characters roll up one line on hover of the parent link/group (50ms stagger per char). */
export function Roll({ children, color2 }: { children: string; color2?: string }) {
  return (
    <span className="pf-roll" aria-label={children} style={color2 ? ({ ["--c2" as string]: color2 }) : undefined}>
      {Array.from(children).map((ch, i) => (
        <span key={i} aria-hidden style={{ ["--i" as string]: i }}>{ch}</span>
      ))}
    </span>
  );
}

export function Corners({ color = "var(--pf-ink)", size = 14 }: { color?: string; size?: number }) {
  const b = { width: size, height: size, borderColor: color } as const;
  return (
    <>
      <i style={b} className="pointer-events-none absolute left-0 top-0 border-l border-t" />
      <i style={b} className="pointer-events-none absolute right-0 top-0 border-r border-t" />
      <i style={b} className="pointer-events-none absolute bottom-0 left-0 border-b border-l" />
      <i style={b} className="pointer-events-none absolute bottom-0 right-0 border-b border-r" />
    </>
  );
}

/** Orange buttons turn white on hover while the label rolls white -> orange; dark buttons only roll the label. */
export function Btn({ children, href, solid = false }: { children: string; href: string; solid?: boolean }) {
  const external = /^https?:/.test(href);
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`group relative inline-flex h-[44px] items-center px-5 text-base transition-colors duration-300 ${solid ? "pf-elev-accent bg-[var(--pf-accent)] text-white hover:bg-[var(--pf-ink)]" : "pf-elev bg-[var(--pf-card)] text-[var(--pf-ink)]"}`}>
      <Roll color2={solid ? "#fff" : ACCENT}>{children}</Roll>
      <Corners />
    </a>
  );
}

export function Section({ id, label, children, className = "" }: { id?: string; label?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative border-t border-black/[0.08] ${className}`}>
      <Corners color="rgba(17,17,19,.8)" size={20} />
      {label && <Reveal y={16}><p className={`px-4 pt-4 text-base ${MUTED}`}>{label}</p></Reveal>}
      {children}
    </section>
  );
}

export function Heading({ title, text }: { title: React.ReactNode; text?: string }) {
  return (
    <div className="grid items-end gap-6 px-4 pt-10 md:grid-cols-[minmax(427px,max-content)_417px] md:gap-0 md:pt-12">
      <Reveal y={24}>
        <h2 className={`${OSW} text-[64px] font-semibold leading-none tracking-[-0.04em] md:pr-8 md:text-[112px] md:tracking-[-4.48px]`}>{title}</h2>
      </Reveal>
      {text && <Reveal y={18} delay={80}><p className={`pb-2 md:pr-8 ${MUTED}`}>{text}</p></Reveal>}
    </div>
  );
}

/** Auto-scrolling strip at a constant speed (px/s), looping seamlessly over two copies. */
export function Marquee({ children, speed = 55, className = "" }: { children: React.ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.getBoundingClientRect().width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={`pf-marq flex w-max ${className}`} style={{ ["--w" as string]: `${-w}px`, ["--dur" as string]: `${w ? w / speed : 30}s` }}>
      <div className="flex shrink-0 items-center">{children}</div>
      <div className="flex shrink-0 items-center" aria-hidden>{children}</div>
    </div>
  );
}

export function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) {
        setN(0);
        return;
      }
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1600);
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [to]);
  return <span ref={ref}>{n}</span>;
}

export const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M2 12 12 2M4.5 2H12v7.5" /></svg>
);

export function LinkedInIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}
