"use client"; // Needs client-side interaction (e.g., Auth state in future)

import Link from 'next/link';
import { Button } from "@/components/ui/button";
import CryoPayLogo from './CryoPayLogo';
// import { useSession, signOut } from 'next-auth/react'; // For later when showing user status

const Header = () => {
  // const { data: session } = useSession(); // For later

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-b border-slate-200 z-50">
      <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
        <CryoPayLogo />
        <div className="hidden md:flex space-x-8 items-center font-medium text-slate-600">
          <a href="/#features" className="hover:text-slate-900 transition-colors">Features</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Pricing</a>
          <a href="#" className="hover:text-slate-900 transition-colors">Security</a>
        </div>
        <div className="flex space-x-2">
          {/* Conditional rendering based on session later */}
          <Button asChild variant="ghost">
            <Link href="/login">Log In</Link>
          </Button>
          <Button asChild>
            <Link href="/onboarding">Get Started</Link>
          </Button>
        </div>
      </nav>
    </header>
  );
};

export default Header;
