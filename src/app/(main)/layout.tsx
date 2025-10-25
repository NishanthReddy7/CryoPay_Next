"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { LayoutGrid, ArrowRightLeft, Users, Settings, LogOut, PanelLeftClose, PanelRightClose } from "lucide-react";
import CryoPayLogo from '@/components/shared/CryoPayLogo';
import { signOut, useSession } from 'next-auth/react'; // Import NextAuth hooks

const Sidebar = ({ isExpanded, isPinned, onTogglePin, onMouseEnter, onMouseLeave }: any) => (
  <aside 
    className={`fixed top-0 left-0 h-full bg-slate-50 border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out z-40 ${isExpanded || isPinned ? 'w-64' : 'w-20'}`}
    onMouseEnter={onMouseEnter}
    onMouseLeave={onMouseLeave}
  >
    <div className="h-16 flex items-center border-b border-slate-200 pl-4">
      {/* Conditionally render Logo based on expanded state */}
       <div className={`${isExpanded || isPinned ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}>
           { (isExpanded || isPinned) && <CryoPayLogo /> }
       </div>
        <div className={`${!(isExpanded || isPinned) ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300 absolute left-4 top-4`}>
             { !(isExpanded || isPinned) && (
                 <Link href="/" className="text-2xl font-bold tracking-tighter cursor-pointer">
                    C<span className="text-slate-500">P</span>
                 </Link>
             )}
       </div>
    </div>
    <nav className="flex-1 px-2 py-4 space-y-2 overflow-y-auto">
      <Link href="/dashboard" className="flex items-center px-4 py-2 text-sm font-medium bg-slate-200 text-slate-900 rounded-lg"><LayoutGrid className="h-5 w-5 flex-shrink-0" />{(isExpanded || isPinned) && <span className="ml-3 whitespace-nowrap">Dashboard</span>}</Link>
      <Link href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"><ArrowRightLeft className="h-5 w-5 flex-shrink-0" />{(isExpanded || isPinned) && <span className="ml-3 whitespace-nowrap">Transactions</span>}</Link>
      <Link href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"><Users className="h-5 w-5 flex-shrink-0" />{(isExpanded || isPinned) && <span className="ml-3 whitespace-nowrap">Contacts</span>}</Link>
      <Link href="#" className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"><Settings className="h-5 w-5 flex-shrink-0" />{(isExpanded || isPinned) && <span className="ml-3 whitespace-nowrap">Settings</span>}</Link>
    </nav>
    <div className="px-2 py-4 border-t border-slate-200">
      <Button variant="ghost" onClick={onTogglePin} className="w-full justify-start px-4 text-slate-600 mb-2">
        {isPinned ? <PanelLeftClose className="h-5 w-5 flex-shrink-0" /> : <PanelRightClose className="h-5 w-5 flex-shrink-0" />}
        {(isExpanded || isPinned) && <span className="ml-3 whitespace-nowrap">{isPinned ? 'Unpin Sidebar' : 'Pin Sidebar'}</span>}
      </Button>
      <Button variant="ghost" onClick={() => signOut({ callbackUrl: '/login' })} className="w-full justify-start px-4 text-slate-600">
        <LogOut className="h-5 w-5 flex-shrink-0" />{(isExpanded || isPinned) && <span className="ml-3 whitespace-nowrap">Log Out</span>}
      </Button>
    </div>
  </aside>
);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isSidebarPinned, setIsSidebarPinned] = useState(false);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const { data: session, status } = useSession(); // Get session status

   if (status === "loading") {
    return <div className="flex justify-center items-center min-h-screen">Loading session...</div>; // Handle loading state
  }

  // If unauthenticated, NextAuth middleware should handle redirect, but this is a fallback
  if (status === "unauthenticated") {
      // router.push('/login'); // Could use router, but middleware is preferred
      return <div className="flex justify-center items-center min-h-screen">Redirecting to login...</div>;
  }

  const handleTogglePin = () => setIsSidebarPinned(!isSidebarPinned);
  const handleMouseEnter = () => !isSidebarPinned && setIsSidebarHovered(true);
  const handleMouseLeave = () => !isSidebarPinned && setIsSidebarHovered(false);

  const isExpanded = isSidebarHovered || isSidebarPinned;

  return (
    <div className="flex bg-white text-slate-800 min-h-screen">
      <Sidebar
        isExpanded={isExpanded}
        isPinned={isSidebarPinned}
        onTogglePin={handleTogglePin}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />
      <main className={`flex-1 transition-all duration-300 ease-in-out ${isExpanded ? 'ml-64' : 'ml-20'}`}>
        {children} {/* Page content will be rendered here */}
      </main>
    </div>
  )
}
