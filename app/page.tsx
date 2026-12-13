import { LandingHeader } from '@/components/landing/landing-header'
import { Hero } from '@/components/landing/hero'
import { Mission } from '@/components/landing/mission'
import { Path } from '@/components/landing/path'
import { SimulatorPreview } from '@/components/landing/simulator-preview'
import { Modules } from '@/components/landing/modules'
import { GetStarted } from '@/components/landing/get-started'
import { Faq } from '@/components/landing/faq'
import { LandingFooter } from '@/components/landing/landing-footer'

export default function HomePage() {
  return (
    <>
      <LandingHeader />
      <main id="main">
        <Hero />
        <Mission />
        <Path />
        <SimulatorPreview />
        <Modules />
        <GetStarted />
        <Faq />
      </main>
      <LandingFooter />
    </>
  )
}
