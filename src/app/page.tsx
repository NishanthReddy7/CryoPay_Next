// src/app/page.tsx - Landing Page (Home)
import Header from '@/components/shared/Header';
import Hero from '@/components/landing/Hero'; // Assume Hero, etc are moved to components/landing
import SocialProof from '@/components/landing/SocialProof';
import Features from '@/components/landing/Features';
import Testimonial from '@/components/landing/Testimonial';
import CallToAction from '@/components/landing/CallToAction';
import Footer from '@/components/shared/Footer';

// You might need to create these subfolders and move the components
// e.g., src/components/landing/Hero.tsx, src/components/shared/Header.tsx

export default function Home() {
  return (
    <div className="bg-white text-slate-800 antialiased">
      <Header />
      <main>
        <Hero />
        <SocialProof />
        <Features />
        <Testimonial />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
