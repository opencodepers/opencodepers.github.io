import { ArrowUpRight } from 'lucide-react'

import { Card } from '../components/Card'
import { Holo } from '../components/Holo'
import { PageHero } from '../components/Nav'
import { CONTACT, SITE } from '../data'
import { useDocumentTitle } from '../lib/storage'

export function Contact() {
  useDocumentTitle('Say hello')
  return (
    <div className="grid gap-2 p-2">
      <PageHero title={CONTACT.title} eyebrow="Contact" intro={CONTACT.intro} art={<Holo kind="cloud" motion />} />
      <div className="grid gap-2 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <ul className="grid gap-2 sm:grid-cols-2">
          {CONTACT.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noreferrer" className="group block h-full">
                <Card className="flex h-full min-h-[190px] flex-col justify-between p-6 transition-colors group-hov:bg-violet group-hov:text-white sm:p-7">
                  <span className="round flex size-11 items-center justify-center rounded-full border border-line-strong text-ink transition-colors group-hov:border-white/40 group-hov:text-white">
                    <ArrowUpRight className="size-5" strokeWidth={1.6} aria-hidden />
                  </span>
                  <span className="mt-8">
                    <span className="display block text-[clamp(1.8rem,1.2rem+1.6vw,2.6rem)]">{l.label}</span>
                    <span className="mt-2 block text-[15px] text-muted transition-colors group-hov:text-white/80">{l.note}</span>
                  </span>
                </Card>
              </a>
            </li>
          ))}
        </ul>
        <Card tone="night" className="flex flex-col gap-6 p-6 sm:p-8">
          <div>
            <p className="caps text-night-muted">Best place to reach me</p>
            <a href={SITE.discord} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-10 items-center text-[clamp(1.5rem,1.2rem+1vw,2.2rem)] tracking-[-0.03em] text-white hov:text-violet-light">
              Cudic Discord
            </a>
          </div>
          <p className="text-white/80">
            Feature ideas, bugs, screenshots of something you built — post it there. I work on Cudic every day and read the server as part of that.
          </p>
          <div className="mt-auto grid gap-2 border-t border-white/12 pt-5 text-sm text-night-muted">
            <span>Based in {SITE.location}</span>
            <span>Updates also land on the Cudic site and dev.to</span>
          </div>
        </Card>
      </div>
    </div>
  )
}
