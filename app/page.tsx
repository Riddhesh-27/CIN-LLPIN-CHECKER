import { Checker } from '@/components/checker/checker'
import { Disclaimer } from '@/components/checker/disclaimer'
import { Hero } from '@/components/checker/hero'
import { SiteHeader } from '@/components/checker/site-header'

export default function Page() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />
      <div className="hero-backdrop relative -mt-16">
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
        <Hero />
      </div>
      <main className="relative mx-auto -mt-20 w-full max-w-6xl flex-1 px-4 pb-16 md:-mt-24 md:px-6 md:pb-24">
        <Checker />
      </main>
      <Disclaimer />
    </div>
  )
}
