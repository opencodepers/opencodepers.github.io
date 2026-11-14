import { ArrowRight, Check } from 'lucide-react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { useState } from 'react'

import { ArrowLink, OutboundLink, Photo, Reveal, Stat, Title } from '../components/Bits'
import { ButtonLink } from '../components/Button'
import { Card } from '../components/Card'
import { Marquee } from '../components/Content'
import { Holo } from '../components/Holo'
import { Nav } from '../components/Nav'
import { ProjectCard } from '../components/ProjectCard'
import { APPROACH, HOME, PROJECTS, SITE, STACK, type ImageKey } from '../data'
import { cx } from '../lib/cx'
import { useDocumentTitle } from '../lib/storage'

const EASE = [0.22, 1, 0.36, 1] as const

function Hero() {
  const reduce = useReducedMotion()
  const dx = useMotionValue(0)
  const dy = useMotionValue(0)
  const x = useSpring(dx, { stiffness: 60, damping: 18, mass: 0.6 })
  const y = useSpring(dy, { stiffness: 60, damping: 18, mass: 0.6 })

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden rounded-[var(--radius-card)] bg-card px-5 pt-3 pb-6 sm:px-8 lg:pb-9"
      onPointerMove={(e) => {
        if (reduce) return
        const rect = e.currentTarget.getBoundingClientRect()
        dx.set(((e.clientX - rect.left) / rect.width - 0.5) * 30)
        dy.set(((e.clientY - rect.top) / rect.height - 0.5) * 22)
      }}
      onPointerLeave={() => {
        dx.set(0)
        dy.set(0)
      }}
    >
      <Nav />
      <div className="relative flex flex-col lg:block lg:h-[clamp(560px,calc(100svh-262px),860px)]">
        {/* Facts, top right */}
        <div className="order-1 mt-8 grid grid-cols-3 gap-4 sm:mt-10 lg:absolute lg:top-[6%] lg:right-0 lg:mt-0 lg:flex lg:gap-[clamp(1.5rem,0.5rem+1.6vw,2.75rem)]">
          {HOME.stats.map((s) => (
            <Stat key={s.label.join(' ')} value={s.value} label={s.label} exact />
          ))}
        </div>

        {/* The chrome knot, leaning with the pointer */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.4, ease: EASE }}
          style={{ x, y }}
          className="order-3 mx-auto -my-4 w-[min(92vw,480px)] lg:absolute lg:top-[3%] lg:left-[11%] lg:m-0 lg:w-[min(39vw,calc((100svh-262px)*0.86),640px)]"
        >
          <Holo kind="knot" motion priority />
        </motion.div>

        {/* Captions, left */}
        <p className="caps relative z-10 order-2 mt-10 max-w-[12.5rem] lg:absolute lg:top-[40%] lg:left-0 lg:mt-0">{HOME.captionTop}</p>
        <p className="caps relative z-10 order-5 mt-8 max-w-[14rem] self-end text-right lg:absolute lg:top-[80%] lg:left-[11%] lg:mt-0 lg:self-auto">{HOME.captionBottom}</p>

        {/* Reach out + headline, bottom right */}
        <div className="relative z-10 order-4 mt-6 flex flex-col items-end lg:absolute lg:right-0 lg:bottom-0 lg:mt-0">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease: EASE }} className="mb-[clamp(1rem,4svh,2.6rem)]">
            <ArrowLink to="/contact">{HOME.reachOut}</ArrowLink>
          </motion.div>
          <h1 id="hero-title" className="display text-right text-[clamp(3.3rem,17.2vw,6rem)] sm:text-[clamp(4rem,13vw,8rem)] lg:text-[min(10.1vw,17svh,10.6rem)]">
            {HOME.headline.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.04em]">
                <motion.span className="block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.15 + i * 0.12, ease: EASE }}>
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
        </div>
      </div>
    </section>
  )
}

const SHOTS: { label: string; image: ImageKey; caption: string }[] = [
  { label: 'Studio', image: 'cudicStudio', caption: 'The workbench: file tree, editor, live preview and console in one tab.' },
  { label: 'Gallery', image: 'cudicGames', caption: 'Every published game gets a page, a cover and a fork button.' },
  { label: 'Landing', image: 'cudicHome', caption: 'Write a game. Send a link. Nothing to install.' },
]

function CudicShowcase() {
  const [shot, setShot] = useState(0)
  const current = SHOTS[shot]

  return (
    <Card as="section" tone="night" aria-labelledby="cudic-title" className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.02fr_1fr] lg:items-center lg:gap-10">
      <div className="flex flex-col">
        <p className="caps text-violet-light">{HOME.cudic.eyebrow}</p>
        <Title id="cudic-title" lines={HOME.cudic.title} align="left" size="lg" className="mt-5" />
        <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-pretty text-white/80">{HOME.cudic.body}</p>
        <ul className="mt-7 grid gap-2.5 text-[15px] text-white/90">
          {HOME.cudic.points.map((p) => (
            <li key={p} className="flex items-start gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-violet-light" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
          <OutboundLink href={SITE.cudic} tone="light">
            {HOME.cudic.live}
          </OutboundLink>
          <ArrowLink to="/work/cudic" tone="light" size="sm" className="text-white/70 hov:text-white">
            {HOME.cudic.case}
          </ArrowLink>
        </div>
      </div>
      <div className="relative">
        <div aria-hidden className="pointer-events-none absolute -top-12 -right-8 z-0 w-36 opacity-80 blur-[1px] sm:w-48">
          <Holo kind="prism" motion />
        </div>
        <div className="relative z-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.image}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.01 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <Photo image={current.image} ratio="16/12" className="rounded-[var(--radius-card-sm)] border border-white/12 shadow-[var(--shadow-float)]" />
            </motion.div>
          </AnimatePresence>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <p key={current.caption} className="caps max-w-[58%] text-white/50" aria-live="polite">
              {current.caption}
            </p>
            <div role="group" aria-label="Cudic screenshots" className="flex gap-1.5">
              {SHOTS.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  aria-pressed={i === shot}
                  onClick={() => setShot(i)}
                  className={cx(
                    'round h-8 rounded-full border px-3 text-[12px] font-medium tracking-[0.02em] uppercase transition-[background-color,border-color,color] duration-[var(--duration-fast)]',
                    i === shot ? 'border-violet-light bg-violet-light/20 text-white' : 'border-white/20 text-white/55 hov:border-white/60 hov:text-white',
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

function Manifesto() {
  return (
    <Card as="section" aria-labelledby="manifesto-title" className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
      <div className="flex flex-col justify-between gap-10">
        <Reveal>
          <Title id="manifesto-title" lines={HOME.manifestoTitle} align="left" size="lg" />
        </Reveal>
        <div className="grid max-w-lg grid-cols-3 gap-4">
          {HOME.stats.map((s) => (
            <Stat key={s.label.join(' ')} value={s.value} label={s.label} align="left" exact />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <p className="caps ml-auto max-w-[26rem] text-right text-[13px] leading-[1.35] text-ink-2">{HOME.manifesto}</p>
        <Photo image="cudicGames" ratio="4/3" className="rounded-[var(--radius-card-sm)]" />
      </div>
    </Card>
  )
}

function Approach() {
  return (
    <section aria-labelledby="approach-title" className="grid gap-2">
      <Card className="grid gap-6 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
        <p className="order-2 max-w-sm text-muted md:order-1">Four habits behind everything on this site, whatever its size.</p>
        <Title id="approach-title" lines={HOME.approachTitle} className="order-1 md:order-2" />
      </Card>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {APPROACH.map((a, i) => (
          <li key={a.title} className="h-full">
            <Reveal delay={i * 0.06} className="h-full">
              <Card tone={a.tone} className="flex h-full min-h-[380px] flex-col p-6 sm:p-7">
                <p className={cx('caps tabular-nums', a.tone === 'white' ? 'text-muted' : 'text-white/80')}>0{i + 1}</p>
                <h3 className="mt-2 self-end text-right text-[clamp(1.35rem,1.05rem+0.8vw,1.75rem)] leading-[1.05] tracking-[-0.03em] uppercase">
                  {a.title.split(' ').map((w) => (
                    <span key={w} className="block">
                      {w}
                    </span>
                  ))}
                </h3>
                <div className="mx-auto my-4 w-[62%] max-w-[220px]" aria-hidden>
                  <Holo kind={a.art} />
                </div>
                <p className={cx('mt-auto text-[15px] leading-snug', a.tone === 'white' ? 'text-muted' : 'text-white/85')}>{a.body}</p>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Work() {
  return (
    <section aria-labelledby="work-title" className="grid gap-2">
      <Card className="flex flex-wrap items-end justify-between gap-6 p-6 sm:p-8">
        <Title id="work-title" lines={HOME.workTitle} align="left" />
        <ArrowLink to="/work">All projects</ArrowLink>
      </Card>
      <div className="grid gap-2 md:grid-cols-2">
        {PROJECTS.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 2) * 0.08}>
            <ProjectCard project={p} size="lg" className="h-full" />
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Stack() {
  return (
    <Card as="section" aria-label={HOME.stackLabel} className="px-6 py-8 sm:px-8">
      <p className="caps mb-5 text-muted">{HOME.stackLabel}</p>
      <Marquee items={STACK} />
    </Card>
  )
}

function Discord() {
  return (
    <Card as="section" tone="violet" aria-labelledby="discord-title" className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end">
      <div>
        <Title id="discord-title" lines={HOME.discordTitle} align="left" size="lg" />
        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/85">{HOME.discordBody}</p>
      </div>
      <OutboundLink href={SITE.discord} tone="light" size="lg" className="lg:pb-2">
        Join the server
      </OutboundLink>
    </Card>
  )
}

function Cta() {
  return (
    <Card as="section" aria-labelledby="cta-title" className="grid gap-8 p-6 sm:p-8 md:grid-cols-[auto_1fr] md:items-end">
      <div className="mx-auto w-[min(70vw,340px)] md:mx-0" aria-hidden>
        <Holo kind="cloud" motion />
      </div>
      <div className="flex flex-col items-end gap-6 text-right">
        <Title id="cta-title" lines={HOME.cta.title} size="lg" />
        <p className="max-w-md text-muted">{HOME.cta.body}</p>
        <ButtonLink to="/contact" variant="violet" size="lg" iconRight={<ArrowRight className="size-5" />}>
          {HOME.cta.action}
        </ButtonLink>
      </div>
    </Card>
  )
}

export function Home() {
  useDocumentTitle()
  return (
    <div className="grid gap-2 p-2">
      <Hero />
      <CudicShowcase />
      <Manifesto />
      <Approach />
      <Work />
      <Stack />
      <Discord />
      <Cta />
    </div>
  )
}
