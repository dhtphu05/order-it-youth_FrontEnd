import Navigation from "@/components/legacy-2026/navigation"
import Hero from "@/components/hero"
import DonationLedger from "@/components/legacy-2026/donation-ledger"
import Activities from "@/components/activities"
import Gallery from "@/components/gallery"
import Footer from "@/components/legacy-2026/footer"
import "../legacy-home.css"

export default function Home() {
  return (
    <main className="legacy-home min-h-screen from-blue-50 via-white to-pink-50">
      <Navigation />
      <Hero />
      <DonationLedger />
      <Activities />
      <Gallery />
      <Footer />
    </main>
  )
}
