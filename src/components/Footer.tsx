import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

import { FOOTER, MENU, SITE } from '../data'
import { buttonClass } from './Button'
import { Card } from './Card'
import { Logo } from './Bits'

export function Footer() {
  return (
    <footer className="px-2 pb-2">
      <Card tone="night" className="px-5 pt-10 pb-6 sm:px-8 sm:pt-14">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div className="max-w-md">
            <p className="display text-[clamp(1.8rem,1.4rem+1.2vw,2.6rem)] leading-[0.95]">{FOOTER.join.title}</p>
            <p className="mt-3 mb-6 text-night-muted">{FOOTER.join.body}</p>
            <a href={SITE.discord} target="_blank" rel="noreferrer" className={buttonClass('light', 'lg')}>
              <span>{FOOTER.join.action}</span>
              <ArrowUpRight className="size-5" aria-hidden />
            </a>
          </div>
          <nav aria-label="Footer">
            <p className="caps mb-3 text-night-muted">Explore</p>
            <ul className="grid grid-cols-2 gap-x-6">
              {MENU.map((m) => (
                <li key={m.to}>
                  <Link to={m.to} className="inline-flex min-h-10 items-center text-white transition-colors hov:text-violet-light">
                    {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-1">
            <address className="text-night-muted not-italic">
              <p className="caps mb-3">Based in</p>
              <span className="block text-white">{SITE.location}</span>
              <span className="mt-2 block text-sm">Building for the browser</span>
            </address>
            <div>
              <p className="caps mb-3 text-night-muted">Elsewhere</p>
              <ul className="flex flex-wrap gap-x-4">
                {SITE.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center text-white hov:text-violet-light">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <p aria-hidden className="display mt-16 -mb-[0.12em] text-center text-[clamp(2.4rem,-0.5rem+12.2vw,13rem)] leading-[0.8] tracking-[-0.07em] text-white select-none">
          {FOOTER.wordmark}
        </p>
        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-white/12 pt-5 text-sm text-night-muted sm:flex-row sm:items-center">
          <span className="flex items-center gap-2">
            <Logo light className="[&_svg]:size-6" />
            {FOOTER.legal}
          </span>
          <a href="#top" className="inline-flex min-h-10 items-center text-white hov:text-violet-light">
            Back to top
          </a>
        </div>
      </Card>
    </footer>
  )
}
