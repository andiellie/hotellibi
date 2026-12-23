import NavBar from '@/components/layout/NavBar'
import Footer from '@/components/layout/Footer'
import Hero from '@/components/sections/Hero'
import Features from '@/components/sections/Features'
import Storyboard from '@/components/sections/Storyboard'
import DashboardTour from '@/components/sections/DashboardTour'
import MailPreview from '@/components/sections/MailPreview'
import ClientsSection from '@/components/sections/clients/ClientsSection'
import Testimonials from '@/components/sections/Testimonials'
import DemoBooking from '@/components/sections/DemoBooking'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import DemoReminderModal from '@/components/ui/DemoReminderModal'

export default function Home() {
  return (
    <>
      <div className="site-shell">
        <NavBar />
        <Hero />
        <Features />
        <DashboardTour />
        <MailPreview />
        <Storyboard />
        <div id="prueba-social">
          <Testimonials />
          <ClientsSection />
        </div>
        <DemoBooking />
      </div>
      <Footer />
      <WhatsAppButton />
      <DemoReminderModal />
    </>
  )
}
