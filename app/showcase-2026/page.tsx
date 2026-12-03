import Navigation from "@/components/navigation";
import Hero from "@/components/recap/hero";
import Introduction from "@/components/recap/introduction";
import Journey from "@/components/recap/journey";
import Impact from "@/components/recap/impact";
import Gallery from "@/components/recap/gallery";
import DonationLedger from "@/components/donation-ledger";
import Closing from "@/components/recap/closing";
import Footer from "@/components/footer";
import type { Metadata } from "next";
import "@/components/recap/scenes.css";

export const metadata: Metadata = {
  title: "Gùi xuân, gieo bản nhỏ — Xuân Tình Nguyện 2026",
  description:
    "Cùng nhìn lại hành trình Xuân Tình Nguyện 2026 tại A Lưới. Những công trình, những cuộc gặp và những yêu thương ở lại.",
  openGraph: {
    title: "Gùi xuân, gieo bản nhỏ — Xuân Tình Nguyện 2026",
    description: "Một hành trình tại A Lưới. Những điều tử tế ở lại.",
    locale: "vi_VN",
    type: "website",
  },
  icons: {
    icon: { url: "/media/recap-2026/campaign-icon.png", sizes: "48x48", type: "image/png" },
  },
};

export default function Showcase2026Page() {
  return (
    <>
      <a href="#main-content" className="recap-skip-link">Bỏ qua điều hướng</a>
      <Navigation />
      <main id="main-content" className="recap-page">
        <Hero />
        <Introduction />
        <Journey />
        <Impact />
        <Gallery />
        <DonationLedger />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
