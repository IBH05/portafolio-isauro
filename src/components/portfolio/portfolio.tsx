"use client";

import { useEffect, useRef, useState } from "react";
import { A, ACCENT, faqs, footer, gallery, GITHUB, LINKEDIN, MAIL, nav, plans, posts, projects, reviewFx, reviews, services, stats } from "./data";
import Lenis from "lenis";
import { AsciiStill, PortraitTransition } from "./portrait";
import { Arrow, Btn, Corners, Count, Heading, LinkedInIcon, LoadUp, Marquee, MUTED, OSW, Reveal, Roll, Section } from "./ui";

export function Portfolio() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 3.2 });
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  const [menu, setMenu] = useState(false);
  const [svc, setSvc] = useState(0);
  const [slide, setSlide] = useState(0);
  const [faq, setFaq] = useState(0);
  const [gal, setGal] = useState(0);
  const [heroOn, setHeroOn] = useState(true);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHeroOn(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % reviews.length), 8000);
    return () => clearInterval(t);
  }, [slide]);

  const r = reviews[slide];
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--pf-bg)] [font-variation-settings:'opsz'_32] font-[family-name:var(--font-inter)] text-base leading-[1.3] tracking-[-0.01em] text-[var(--pf-ink)]">
      <div aria-hidden className="pf-grain pointer-events-none absolute inset-0 z-0" />
      <header className="absolute inset-x-0 top-[17px] z-50 flex justify-center">
        <nav className="hidden h-[38px] w-[427px] items-center justify-between border border-black/[0.08] bg-[var(--pf-bg)]/90 px-4 shadow-[0_6px_20px_-8px_rgba(17,17,19,0.18)] backdrop-blur md:flex">
          {nav.map(([n, h], i) => (
            <a key={n} href={h} style={i === 0 ? { color: ACCENT } : undefined}><Roll>{n}</Roll></a>
          ))}
        </nav>
        <button aria-label="Menu" onClick={() => setMenu(!menu)} className="absolute right-5 top-4 flex size-10 flex-col items-center justify-center gap-1.5 pf-elev bg-[var(--pf-card)] md:hidden">
          <span className={`h-px w-5 bg-[var(--pf-ink)] transition ${menu ? "translate-y-[3.5px] rotate-45" : ""}`} />
          <span className={`h-px w-5 bg-[var(--pf-ink)] transition ${menu ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
        </button>
        {menu && (
          <div className="absolute inset-x-5 top-16 flex flex-col gap-4 pf-elev bg-[var(--pf-card)] p-6 md:hidden">
            {nav.map(([n, h]) => (<a key={n} href={h} onClick={() => setMenu(false)} className="text-lg">{n}</a>))}
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1280px]">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-full md:block">
          {[0, 427, 853, 1279].map((x) => (<span key={x} className="absolute inset-y-0 w-px bg-black/[0.06]" style={{ left: x }} />))}
        </div>

        {/* hero */}
        <section id="home" ref={heroRef} data-play={heroOn ? "1" : undefined} className="relative mt-[55px]">
          <Corners color="rgba(17,17,19,.8)" size={20} />
          <div className="grid md:grid-cols-3">
            <div className="relative px-6 pb-4 pt-6 md:col-span-2 md:h-[281px] md:pt-4">
              <h1 className={`${OSW} text-[72px] font-semibold leading-[0.95] tracking-[-0.04em] md:text-[112px] md:leading-[112px] md:tracking-[-4.48px]`}>
                <span className="pf-load-word" style={{ ["--d" as string]: "0.1s" }}>Hola,</span>{" "}
                <span className="pf-load-word" style={{ ["--d" as string]: "0.2s" }}>soy</span><br />
                <span className="pf-load-word" style={{ ["--d" as string]: "0.3s" }}>Isauro</span>
              </h1>
            </div>
            <LoadUp delay={0.3} className="flex items-end justify-end"><p className={`px-4 pb-3 text-right ${MUTED}`}>Disponible para proyectos 2026</p></LoadUp>
          </div>
          <div className="grid border-t border-black/[0.08] md:grid-cols-3">
            <div className="flex flex-col justify-between px-6 py-6 md:h-[498px]">
              <LoadUp delay={0.3}><p className={MUTED}>© 2026</p></LoadUp>
              <LoadUp delay={0.4} className="hidden md:block"><p className={MUTED}>Correo: <a href={MAIL} className="hover:text-[var(--pf-ink)]">isaurobucio@gmail.com</a></p></LoadUp>
            </div>
            <div className="pf-elev-lg pf-load-fade overflow-hidden">
              <PortraitTransition className="pf-load-curtain aspect-[854/994] md:aspect-auto md:h-[498px]" />
            </div>
            <div className="flex flex-col justify-end gap-10 px-5 py-6 md:h-[498px] md:pr-[19px]">
              <LoadUp delay={0.3}><p className={`max-w-[387px] ${MUTED}`}>Construyo software, sistemas y herramientas con enfoque en ciberseguridad. Estudio Ingeniería en Sistemas y trabajo en proyectos web, redes, Linux y bases de datos para que las ideas funcionen de verdad.</p></LoadUp>
              <LoadUp delay={0.4} className="self-end"><Btn href={MAIL} solid>Hablemos</Btn></LoadUp>
            </div>
          </div>
          <div className={`grid grid-cols-3 border-t border-black/[0.08] py-[22px] text-center font-medium ${MUTED}`}>
            {([["GitHub", GITHUB], ["LinkedIn", LINKEDIN], ["Correo", MAIL]] as const).map(([s, h], i) => (<LoadUp key={s} delay={0.5 + i * 0.05}><a href={h} {...(/^https?:/.test(h) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="inline-flex items-center gap-2 hover:text-[var(--pf-ink)]">{s === "LinkedIn" && <LinkedInIcon />}<Roll>{s}</Roll></a></LoadUp>))}
          </div>
          <div className="flex h-[171px] items-center gap-6 overflow-hidden px-6 md:grid md:grid-cols-[427px_1fr] md:gap-0 md:px-0 md:pl-6">
            <div className="flex items-center gap-[41px] md:pr-0">
              <span className={`shrink-0 ${MUTED}`}>Tecnologías</span>
              <span className="hidden h-px flex-1 bg-black/10 md:block" />
            </div>
            <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
              <Marquee speed={50.8} className="whitespace-nowrap text-[var(--pf-ink)]/40">
                <div className="flex shrink-0 items-center gap-[31px] pr-4">
                  {["Python", "Java", "JavaScript", "React", "Next.js", "PostgreSQL", "Docker", "AWS", "Linux", "Cisco Packet Tracer", "Wireshark", "Cisco", "Git"].map((t) => (
                    <span key={t} className="font-[family-name:var(--font-jakarta)] text-[19px] font-semibold tracking-[-0.6px]">{t}</span>
                  ))}
                </div>
              </Marquee>
            </div>
          </div>
        </section>

        {/* about */}
        <Section id="about" className="pt-16">
          <Reveal y={24} className="grid md:grid-cols-3">
            <div className="hidden md:block" />
            <div className="px-6 md:px-6">
              <p className={MUTED}>Isauro Bucio</p>
              <div className="mt-6 flex h-10 items-center">
                {["python", "react", "postgresql", "linux"].map((n) => (
                  <span key={n} className="-ml-2 flex size-9 items-center justify-center border border-white/15 bg-[var(--pf-ink)] first:ml-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img loading="lazy" decoding="async" src={`${A}tech-${n}.svg`} alt={n} className="size-5" />
                  </span>
                ))}
                <span className="-ml-2 flex size-9 items-center justify-center border border-white/15 bg-[var(--pf-ink)] text-xs text-white">26+</span>
              </div>
              <p className={`mt-4 ${MUTED}`}>Más de 25 tecnologías en mi stack</p>
              <p className="mt-1 text-[11px] tracking-[3px]" style={{ color: ACCENT }}>★★★★★</p>
              <p className={`mt-7 text-[18px] leading-[23.4px] ${MUTED}`}>Isauro es desarrollador de software y estudiante de sexto semestre de Ingeniería en Sistemas Computacionales en el TecNM. Le interesa construir soluciones claras y funcionales, y seguir creciendo en ciberseguridad, redes, Linux y bases de datos. Radica en Morelia, México, y colabora en proyectos de forma remota.</p>
            </div>
            <div className="flex items-end justify-end px-4 pb-1 pt-6 md:pr-6"><Btn href={GITHUB}>Más sobre mí</Btn></div>
          </Reveal>
          <div className="mt-12 grid gap-3 pb-24 md:grid-cols-4 md:pb-28">
            {stats.map(([n, t, d], i) => (
              <Reveal key={t} y={32} delay={i * 90} className={i % 2 ? "md:mt-10" : ""}>
                <div className="pf-elev bg-[var(--pf-card)] p-5">
                  <div className="flex items-start">
                    <span className={`${OSW} text-[96px] font-medium leading-[115px] tracking-[-3px]`}><Count to={n} /></span>
                    <span className="ml-3 mt-1 text-[14px] font-bold text-[var(--pf-ink)]">[ + ]</span>
                  </div>
                  <h3 className="mt-[30px] text-[20px] font-medium tracking-[-0.02em]">{t}</h3>
                  <p className={`mt-6 ${MUTED}`}>{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* projects */}
        <Section id="projects" label="Trabajos recientes" className="mt-24">
          <Heading title="Proyectos" text="Algunos proyectos en los que he trabajado: desde plataformas y herramientas hasta investigación en seguridad. Cada uno con un objetivo distinto y el mismo enfoque: que funcione bien y se entienda." />
          <div className="px-4 pt-6 md:absolute md:right-4 md:top-[84px] md:pt-0"><Btn href={`${GITHUB}?tab=repositories`}>Ver todos los proyectos</Btn></div>
          <div className="grid gap-6 pb-24 pt-20 md:grid-cols-[364px_364px_528px] md:gap-3 md:pb-[100px]">
            {projects.map((p, i) => (
              <Reveal key={p.title} y={24} delay={i * 100} className={p.cls}>
                <article className="group relative">
                  <div className="pf-elev-lg relative overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img loading="lazy" decoding="async" src={`${A}${p.img}`} alt={p.title} className="w-full object-cover transition-transform duration-[600ms] ease-[cubic-bezier(.12,.23,.5,1)] group-hover:scale-110" style={{ aspectRatio: p.ar }} />
                    <span className="absolute left-3 top-3 rounded-full pf-elev bg-[var(--pf-card)]/90 px-3 py-1.5 text-xs">{p.tag}</span>
                  </div>
                  <div className="flex items-start justify-between px-5 pt-5">
                    <h3 className="text-[20px] font-medium tracking-[-0.02em]">{p.title}</h3>
                    <span className="mt-1 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"><Arrow /></span>
                  </div>
                  <p className={`px-5 pb-5 pt-3 ${MUTED}`}>{p.text}</p>
                  <Corners color={ACCENT} size={8} />
                </article>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* services */}
        <Section id="services" label="Qué hago" className="mt-24">
          <Heading title="Servicios" text="Soporte técnico que se siente claro, enfocado y pensado para tus objetivos. Ya sea que empieces desde cero o mejores algo existente, me adapto a lo que necesitas y te ayudo a avanzar." />
          <Reveal y={40} className="grid gap-8 pb-24 pt-16 md:grid-cols-[427px_426px_427px] md:gap-0 md:pb-[30px]">
            {services.map(([t, d], i) => {
              const alignR = i >= 2;
              const on = svc === i;
              return (
                <div key={t} onMouseEnter={() => setSvc(i)} onFocus={() => setSvc(i)} tabIndex={0}
                  className={`cursor-pointer px-6 outline-none md:h-[296px] ${alignR ? "md:text-right" : ""}`}
                  style={{ gridRow: (i % 2) + 1, gridColumn: alignR ? 3 : 1 }}>
                  <h3 className={`${OSW} text-[36px] font-medium leading-[39.6px] tracking-[-1.44px] transition-colors duration-300 ${on ? "text-[var(--pf-ink)]" : "text-[var(--pf-ink)]/40"}`}>{t}</h3>
                  <p className={`mt-8 max-w-[400px] ${alignR ? "md:ml-auto" : ""} ${MUTED}`}>{d}</p>
                  {!alignR && (
                    <div className={`mt-12 transition-opacity duration-300 ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}>
                      <Btn href={MAIL} solid>Iniciar proyecto</Btn>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="pf-elev-lg relative hidden self-start md:block" style={{ gridRow: "1 / span 2", gridColumn: 2 }}>
              {services.map(([t, , img], i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img loading="lazy" decoding="async" key={t} src={`${A}${img}`} alt={t} className={`${i ? "absolute inset-0" : ""} h-[522px] w-[427px] object-cover transition-opacity duration-500 ${svc === i ? "opacity-100" : "opacity-0"}`} />
              ))}
            </div>
          </Reveal>
        </Section>

        {/* feedback */}
        <Section label="Clientes" className="mt-24">
          <Heading title="Feedback" text="No son simples elogios: son reflexiones honestas de personas con las que he colaborado. Fundadores, equipos de producto y creativos que llegaron con un reto." />
          <Reveal y={32} className="pb-24 pt-20 md:pb-[100px]">
            <div className="grid gap-8 md:grid-cols-[422px_1fr] md:pl-[427px]">
              <div className="pf-elev-lg relative h-[438px] w-full overflow-hidden md:w-[422px]">
                {reviews.map((x, i) => (
                  <AsciiStill key={x[2]} active={slide === i} {...reviewFx[x[5]]} src={`${A}${x[5]}`} alt={x[2]} className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${slide === i ? "opacity-100" : "opacity-0"}`} />
                ))}
                <Corners color={ACCENT} size={6} />
              </div>
              <div key={slide} className="pf-reveal pf-in flex flex-col justify-center px-4 md:max-w-[424px] md:pl-[25px] md:pr-8">
                <h3 className={`${OSW} text-[36px] font-medium leading-[39.6px] tracking-[-1.44px]`}>{r[0]}</h3>
                <p className={`mt-9 ${MUTED}`}>{r[1]}</p>
                <p className="mt-8 text-[18px]">{r[2]}</p>
                <p className={`mt-3 text-xs ${MUTED}`}>{r[3]}</p>
                <p className="mt-3 text-xs"><span style={{ color: ACCENT }}>★★★★★</span> <span className={MUTED}>{r[4]}</span></p>
              </div>
            </div>
            <div className="mt-8 flex gap-6 px-4 md:ml-[886px] md:px-0">
              <button aria-label="Previous" onClick={() => setSlide((slide + reviews.length - 1) % reviews.length)} className="flex size-10 items-center justify-center rounded-full bg-[var(--pf-ink)] transition hover:bg-[var(--pf-accent)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" decoding="async" src={`${A}6tTbkXggWgQCAJ4DO2QEdXXmgM.svg`} alt="" className="size-10" />
              </button>
              <button aria-label="Next" onClick={() => setSlide((slide + 1) % reviews.length)} className="flex size-10 items-center justify-center rounded-full bg-[var(--pf-ink)] transition hover:bg-[var(--pf-accent)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" decoding="async" src={`${A}11KSGbIZoRSg4pjdnUoif6MKHI.svg`} alt="" className="size-10" />
              </button>
            </div>
          </Reveal>
        </Section>

        {/* pricing */}
        <Section id="tools" label="Lo que domino" className="mt-24">
          <Heading title="Herramientas" text="Desde redes y servidores hasta software de oficina y diseño: las herramientas que uso para construir, configurar y resolver." />
          <div className="grid items-start gap-3 pb-24 pt-14 md:grid-cols-2 md:pb-[100px]">
            {plans.map((p, i) => (
              <Reveal key={p.name} y={24} delay={i * 100} className={i ? "md:mt-[10px]" : ""}>
                <div className="pf-elev bg-[var(--pf-card)] px-9 pb-9 pt-[38px] md:min-h-[676px]">
                  <div className="flex items-start justify-between">
                    <h3 className="text-[20px] font-medium tracking-[-0.02em]">{p.name}</h3>
                  </div>
                  <p className="mt-6 max-w-[311px] text-[var(--pf-ink)]/70">{p.desc}</p>
                  <p className="mt-[50px] text-xs text-[var(--pf-ink)]/70">Qué incluye</p>
                  <ul className="mt-6 space-y-[22px] text-[18px] leading-[23.4px]">
                    {p.items.map((it) => (
                      <li key={it} className="flex gap-3"><span className="mt-[7px] inline-block size-2.5 shrink-0 border-b border-l" style={{ borderColor: ACCENT }} />{it}</li>
                    ))}
                  </ul>
                  <div className="mt-12 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-[var(--pf-ink)]/70"><span style={{ color: ACCENT }}>*</span> {p.note}</p>
                      <p className={`${OSW} mt-3 text-[48px] font-medium leading-[62px] tracking-[-1.92px]`}>{p.price}</p>
                    </div>
                    <Btn href={MAIL} solid>Hablemos</Btn>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* faq */}
        <Section id="faq" label="Preguntas rápidas" className="mt-24">
          <Heading title="Respuestas" text="Sin tecnicismos innecesarios: respuestas directas a las preguntas más comunes sobre cómo trabajo, qué hago y qué puedes esperar." />
          <div className="grid gap-6 pb-24 pt-20 md:grid-cols-[432px_1fr] md:gap-5 md:pb-[100px]">
            <Reveal y={24} className="pf-elev-lg hidden self-end md:block"><div className="relative h-[592px] w-[432px] overflow-hidden"><AsciiStill src={`${A}8TnZCXM9xt5jX3LHQO3oVbI9dIw.webp`} alt="Imagen de preguntas frecuentes" tint className="absolute inset-0 size-full object-cover" /></div></Reveal>
            <div className="space-y-2">
              {faqs.map(([q, a], i) => {
                const on = faq === i;
                return (
                  <Reveal key={q} y={24}><div className="pf-elev bg-[var(--pf-card)]">
                    <button onClick={() => setFaq(on ? -1 : i)} aria-expanded={on} className={`flex w-full items-center justify-between px-5 py-[26px] text-left text-[20px] font-medium tracking-[-0.02em] transition-colors ${on ? "text-[var(--pf-ink)]" : "text-[var(--pf-ink)]/40 hover:text-[var(--pf-ink)]/70"}`}>
                      {q}
                      <span className="flex size-8 items-center justify-center bg-[var(--pf-bg)]" style={{ color: ACCENT }}><svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.3" className="transition-transform duration-300 ease-[cubic-bezier(.12,.23,.5,1)]" style={{ transform: on ? "none" : "rotate(45deg)" }}><path d="M6 0v12M0 6h12" /></svg></span>
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        <p className={`flex gap-3 px-5 pb-8 md:max-w-[640px] ${MUTED}`}><span className="mt-[6px] size-1.5 shrink-0 rounded-full" style={{ background: ACCENT }} />{a}</p>
                      </div>
                    </div>
                  </div></Reveal>
                );
              })}
            </div>
          </div>
        </Section>

        {/* news */}
        <Section id="terminados" label="Terminados" className="mt-24">
          <div className="relative">
            <Reveal y={24} className="px-4 pt-14">
              <h2 className={`${OSW} text-[64px] font-semibold leading-none tracking-[-0.04em] md:text-[112px] md:leading-[112px] md:tracking-[-4.48px]`}>Misión<br />cumplida</h2>
            </Reveal>
            <div className="px-4 pt-6 md:absolute md:right-4 md:top-[120px] md:pt-0"><Btn href={GITHUB} solid>Ver GitHub</Btn></div>
          </div>
          <div className="mt-10 md:ml-[427px] md:pb-[100px]">
            {posts.map(([d, tag, t, x, img]) => (
              <Reveal key={t} y={16}>
                <article className="group grid gap-5 border-t border-black/[0.08] py-[30px] md:grid-cols-[264px_1fr]">
                  <div className="pf-elev-lg overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img loading="lazy" decoding="async" src={`${A}${img}`} alt={t} className="aspect-[264/282] w-full object-cover transition-transform duration-[600ms] ease-[cubic-bezier(.12,.23,.5,1)] group-hover:scale-[1.2]" />
                  </div>
                  <div className="flex flex-col pr-2">
                    <div className="flex gap-2 text-xs"><span className="rounded-full pf-elev bg-[var(--pf-card)] px-3 py-1.5 text-[var(--pf-ink)]/50">{d}</span><span className="rounded-full pf-elev bg-[var(--pf-card)] px-3 py-1.5 text-[var(--pf-ink)]/50">{tag}</span></div>
                    <h3 className="mt-7 text-[20px] font-medium tracking-[-0.02em]">{t}</h3>
                    <p className={`mt-4 ${MUTED}`}>{x}</p>
                    <div className="mt-auto pt-8"><Btn href={MAIL}>Quiero saber más</Btn></div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* contact */}
        <Section id="contact" className="mt-10 overflow-hidden pt-10">
          <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
            <Marquee className={`${OSW} whitespace-nowrap text-[96px] font-semibold leading-[1.1] tracking-[-0.04em] md:text-[112px] md:tracking-[-4.48px]`}>
              {[0, 1, 2, 3].map((k) => (<span key={k} className="flex items-center gap-[26px] pr-[26px]">Contáctame<i className="inline-block size-[14px] rounded-full" style={{ background: ACCENT }} /></span>))}
            </Marquee>
          </div>
          <div className="mt-10 flex items-end gap-[10px] overflow-hidden pb-[60px] md:h-[350px]">
            {gallery.map(([g, alt], i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img loading="lazy" decoding="async" key={g} src={`${A}${g}`} alt={alt} onMouseEnter={() => setGal(i)} onFocus={() => setGal(i)} onClick={() => setGal(i)} data-active={gal === i ? "1" : undefined} className="pf-gal aspect-[3/4] w-1/3 shrink-0 object-cover md:w-[205px]" style={{ ["--r" as string]: ["0deg", "3deg", "-3deg", "3deg", "-3deg", "1deg"][i], ["--y" as string]: `${[89, 74, 40, 80, 34, 67][i]}px` }} />
            ))}
          </div>
          <div className="mt-20 grid gap-12 border-t border-black/[0.08] px-2 pb-16 pt-24 md:grid-cols-3">
            <div className="md:pl-2">
              <h3 className={`${OSW} text-[36px] font-medium leading-[39.6px] tracking-[-1.44px]`}>Una buena idea necesita un buen inicio.<br />Yo puedo ayudarte con eso.</h3>
              <div className="mt-8"><Btn href={MAIL} solid>Hablemos</Btn></div>
            </div>
            <div className="hidden md:block" />
            <div className="grid grid-cols-2 gap-x-8 gap-y-10">
              {footer.map(([h, items, right]) => (
                <div key={h} className={right ? "text-right" : ""}>
                  <h4 className="text-[20px] font-medium tracking-[-0.02em]">{h}</h4>
                  <ul className={`mt-4 space-y-1 ${MUTED} ${right ? "" : "flex flex-wrap gap-x-4"}`}>
                    {items.map(([text, href]) => (
                      <li key={text}>{!right && <span className="mr-1" style={{ color: ACCENT }}>•</span>}{href ? <a href={href} {...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="hover:text-[var(--pf-ink)]">{text}</a> : text}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className={`grid grid-cols-3 border-y border-black/[0.08] py-5 ${MUTED}`}>
            <span className="pl-5">© 2026 Isauro Bucio Hurtado</span><a href={GITHUB} target="_blank" rel="noopener noreferrer" className="text-center">GitHub</a><a href="#home" className="pr-5 text-right">Volver arriba ↑</a>
          </div>
          <Reveal y={172} className="pt-14">
            <svg viewBox="0 0 1000 250" role="img" aria-label="Isauro" className="w-full text-[var(--pf-ink)]">
              <text x="0" y="246" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="300" fontWeight="700" fill="currentColor" className={OSW}>Isauro</text>
            </svg>
          </Reveal>
        </Section>
      </main>
    </div>
  );
}
