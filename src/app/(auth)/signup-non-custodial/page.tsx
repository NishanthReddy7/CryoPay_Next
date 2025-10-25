"use client";

import { useState } from 'react';
import Link from 'next/link';
// import { useRouter } from 'next/navigation'; // Use if redirecting after wallet connection
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import CryoPayLogo from '@/components/shared/CryoPayLogo';
import React from 'react'; // Import React

// Placeholder Icons - Replace with actual SVGs or library components
const MetamaskIcon = () => (<div className='w-8 h-8 bg-orange-200 rounded-full flex items-center justify-center text-orange-600'>M</div>);
const CoinbaseIcon = () => (<div className='w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center text-blue-600'>C</div>);
const WalletconnectIcon = () => (<div className='w-8 h-8 bg-sky-200 rounded-full flex items-center justify-center text-sky-600'>W</div>);


interface WalletButtonProps {
    name: string;
    tag?: string;
    icon: React.ReactNode;
    onClick?: () => void; // Add onClick handler
}

const WalletButton: React.FC<WalletButtonProps> = ({ name, tag, icon, onClick }) => (
    <Button onClick={onClick} variant="outline" className="w-full h-16 justify-start p-4 text-lg">
        <span className="w-8 h-8 mr-4 flex items-center justify-center">{icon}</span>
        {name}
        {tag && <span className="ml-auto text-xs font-semibold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">{tag}</span>}
    </Button>
);


export default function SignUpNonCustodialPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  // const router = useRouter(); // Initialize router if needed

  // Placeholder for wallet connection logic
  const handleConnectWallet = (walletType: string) => {
    console.log(`Attempting to connect with ${walletType}...`);
    // Here you would integrate Ethers.js, MetaMask SDK, WalletConnect logic
    // On successful connection and potentially signing a message:
    // 1. Send wallet address and user details (name) to your backend to create/link profile
    // 2. Potentially receive a JWT from backend via NextAuth or custom API
    // 3. Redirect to dashboard: router.push('/dashboard');
    alert(`Wallet connection for ${walletType} not implemented yet.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col p-4 font-sans">
      <header className="w-full max-w-md mx-auto py-6 flex-shrink-0">
        <div className="flex justify-center"><CryoPayLogo /></div>
        <div className="mt-4"><p className="text-sm text-slate-500 font-medium mb-1 text-center">Step 2 of 3</p><div className="w-full bg-slate-200 rounded-full h-1.5"><div className="bg-slate-800 h-1.5 rounded-full" style={{ width: '66%' }}></div></div></div>
      </header>
      <main className="flex-grow flex items-center justify-center">
        <div className="w-full max-w-md bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-center mb-8"><h1 className="text-3xl font-bold tracking-tighter text-slate-900">Create Your Profile</h1><p className="text-slate-500 mt-2">Just a few details before you connect your wallet.</p></div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="firstName">First Name</Label><Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="lastName">Last Name</Label><Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} /></div></div>
            <Separator className="!my-6" />
            <div>
                <Label className="text-base font-semibold">Connect Your Wallet</Label>
                <p className="text-sm text-slate-500 mb-4">Choose your wallet to create and secure your account.</p>
                <div className="space-y-3">
                    <WalletButton name="MetaMask" tag="Popular" icon={<MetamaskIcon />} onClick={() => handleConnectWallet('MetaMask')} />
                    <WalletButton name="WalletConnect" icon={<WalletconnectIcon />} onClick={() => handleConnectWallet('WalletConnect')} />
                    <WalletButton name="Coinbase Wallet" icon={<CoinbaseIcon />} onClick={() => handleConnectWallet('Coinbase')} />
                </div>
            </div>
          </div>
        </div>
      </main>
      <footer className="w-full text-center py-4 flex-shrink-0"><p>Already have an account? <Link href="/login" className="font-semibold text-slate-800">Log In</Link></p></footer>
    </div>
  );
}
