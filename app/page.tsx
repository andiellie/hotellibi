import NavBar from '@/components/layout/NavBar'
import Footer from '@/components/layout/Footer'
import Hero from '@/components/sections/Hero'
import Features from '@/components/sections/Features'
import DashboardTour from '@/components/sections/DashboardTour'
import KeyMetrics from '@/components/sections/KeyMetrics'
import ClientsSection from '@/components/sections/clients/ClientsSection'
import Testimonial from '@/components/sections/Testimonial'
import BigStatement from '@/components/sections/BigStatement'
import DemoBooking from '@/components/sections/DemoBooking'
import WhatsAppButton from '@/components/ui/WhatsAppButton'

export default function Home() {
  return (
    <>
      <div className="site-shell">
        <NavBar />
        <Hero />
        <Features />
        <DashboardTour />
        <KeyMetrics />
        <div id="prueba-social">
          <Testimonial which="testimonial2" id="testimonios-2" />
          <ClientsSection />
          <Testimonial />
        </div>
        <BigStatement />
        <DemoBooking />
      </div>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
