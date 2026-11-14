import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { ArrowLink, Badge, OutboundLink, Photo, Reveal } from '../components/Bits'
import { ButtonLink } from '../components/Button'
import { Card } from '../components/Card'
import { Nav } from '../components/Nav'
import { ProjectCover } from '../components/ProjectCard'
import { PROJECTS } from '../data'
import { useDocumentTitle } from '../lib/storage'
import { NotFound } from './NotFound'

export function CaseStudy() {
  const { slug } = useParams()
  const index = PROJECTS.findIndex((p) => p.slug === slug)
  const project = PROJECTS[index]
  useDocumentTitle(project?.name ?? 'Project not found')
  if (!project) return <NotFound title="Project not found" body="That project has moved or never existed. Have a look at the rest of the work." to="/work" action="All projects" />
  const next = PROJECTS[(index + 1) % PROJECTS.length]

  return (
    <div className="grid gap-2 p-2">
      <section aria-labelledby="cs-title" className="rounded-[var(--radius-card)] bg-card px-5 pt-3 pb-6 sm:px-8 sm:pb-8">
        <Nav />
        <Link to="/work" className="mt-8 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-muted hov:text-ink">
          <ArrowLeft className="size-4" aria-hidden />
          All projects
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="caps text-violet">{project.kicker}</p>
            <h1 id="cs-title" className="display mt-4 max-w-5xl text-[clamp(2.6rem,1rem+5.2vw,6.4rem)] leading-[0.9] text-balance">
              {project.title}
            </h1>
          </div>
          <dl className="grid grid-cols-3 gap-6 text-sm lg:grid-cols-1 lg:gap-3 lg:text-right">
            <div>
              <dt className="caps text-muted">Year</dt>
              <dd className="mt-1 tabular-nums">{project.year}</dd>
            </div>
            <div>
              <dt className="caps text-muted">Project</dt>
              <dd className="mt-1">{project.name}</dd>
            </div>
            <div>
              <dt className="caps text-muted">Kind</dt>
              <dd className="mt-1 flex flex-wrap gap-1.5 lg:justify-end">
                {project.tags.map((d) => (
                  <Badge key={d}>{d}</Badge>
                ))}
              </dd>
            </div>
          </dl>
        </div>
        <ProjectCover project={project} ratio="16/8" className="mt-8 rounded-[var(--radius-card-sm)]" />
      </section>

      <div className="grid gap-2 md:grid-cols-[1fr_1fr]">
        <Card className="p-6 sm:p-8">
          <p className="caps text-muted">Overview</p>
          <p className="mt-4 text-[clamp(1.3rem,1rem+1vw,2rem)] leading-[1.15] tracking-[-0.03em] text-balance">{project.summary}</p>
          {project.links.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
              {project.links.map((l) => (
                <li key={l.href}>
                  <OutboundLink href={l.href} size="sm">
                    {l.label}
                  </OutboundLink>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="grid gap-8 p-6 sm:p-8">
          <div>
            <h2 className="caps text-muted">The problem</h2>
            <p className="mt-3 text-ink-2">{project.problem}</p>
          </div>
          <div>
            <h2 className="caps text-muted">How it works</h2>
            <p className="mt-3 text-ink-2">{project.approach}</p>
          </div>
        </Card>
      </div>

      <Card as="section" tone="night" aria-labelledby="facts-title" className="p-6 sm:p-8">
        <h2 id="facts-title" className="caps text-night-muted">
          The detail
        </h2>
        <ul className="mt-6 grid gap-8 sm:grid-cols-3">
          {project.facts.map((r) => (
            <li key={r.label}>
              <p className="text-[clamp(3rem,2rem+3vw,5.5rem)] leading-none font-normal tracking-[-0.06em]">{r.value}</p>
              <p className="mt-3 max-w-[16rem] text-night-muted">{r.label}</p>
            </li>
          ))}
        </ul>
      </Card>

      {project.gallery.length > 0 && (
        <div className={`grid gap-2 ${project.gallery.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {project.gallery.map((image, i) => (
            <Reveal key={image} delay={(i % 2) * 0.06} className={i === 0 && project.gallery.length > 2 ? 'md:col-span-2' : undefined}>
              <Photo image={image} ratio={i === 0 && project.gallery.length > 2 ? '16/8' : '4/3'} className="rounded-[var(--radius-card)]" alt="" />
            </Reveal>
          ))}
        </div>
      )}

      <Card className="flex flex-wrap items-end justify-between gap-6 p-6 sm:p-8">
        <div>
          <p className="caps text-muted">Try it</p>
          <p className="mt-2 max-w-md text-[17px] text-ink-2">
            {project.name === 'Cudic'
              ? 'Open Cudic, start a project from a template and publish it — the gallery is public and the feedback channels are in the Discord.'
              : 'Every project here is live or readable. The source and the running version are one click away.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          {project.links.map((l) => (
            <OutboundLink key={l.href} href={l.href}>
              {l.label}
            </OutboundLink>
          ))}
          <ArrowLink to="/contact" tone="ink" size="sm">
            Say hello
          </ArrowLink>
        </div>
      </Card>

      <Link to={`/work/${next.slug}`} className="group grid gap-6 rounded-[var(--radius-card)] bg-card p-2 sm:grid-cols-[1fr_1.1fr] sm:items-center">
        <div className="order-2 p-4 sm:order-1 sm:p-6">
          <p className="caps text-muted">Next project</p>
          <p className="display mt-4 text-[clamp(2.2rem,1.4rem+2.6vw,4.4rem)] transition-colors group-hov:text-violet">{next.name}</p>
          <p className="mt-3 max-w-md text-muted">{next.title}</p>
        </div>
        <ProjectCover project={next} ratio="16/10" className="order-1 rounded-[calc(var(--radius-card)-8px)] sm:order-2" />
      </Link>
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <p className="text-muted">Everything lives in the browser, and most of it starts with a conversation in the Discord.</p>
        <ButtonLink to="/contact" variant="violet">
          Say hello
        </ButtonLink>
      </Card>
    </div>
  )
}
