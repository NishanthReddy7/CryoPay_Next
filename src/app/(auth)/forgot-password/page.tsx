"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, MailCheck, Loader2 } from 'lucide-react';
import CryoPayLogo from '@/components/shared/CryoPayLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailValid) return;
    setIsLoading(true);
    setError('');

    try {
        // Replace with your actual API endpoint for password reset
        // const response = await fetch('/api/auth/forgot-password', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ email }),
        // });
        // const data = await response.json();
        // if (!response.ok) throw new Error(data.message || 'Failed to send reset link.');

        // Simulate API call for now
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log(`Password reset requested for ${email}`);
        setSubmitted(true);

    } catch(err: any) {
        setError(err.message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      <header className="absolute top-8"><CryoPayLogo /></header>
      <div className="w-full max-w-md bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        {!submitted ? (
          <>
            <div className="text-center mb-8"><h1 className="text-3xl font-bold tracking-tighter text-slate-900">Forgot Password?</h1><p className="text-slate-500 mt-2">Enter your email and we'll send you a reset link.</p></div>
             {error && <div className="bg-red-50 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2"><Label htmlFor="email">Your Email Address</Label><div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" /><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div></div>
              <Button type="submit" disabled={!isEmailValid || isLoading} className="w-full">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Send Reset Link
              </Button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <MailCheck className="mx-auto h-16 w-16 text-green-500 mb-4" />
            <h1 className="text-2xl font-bold text-slate-900">Check Your Email</h1>
            <p className="text-slate-500 mt-2">If an account with that email exists, we have sent a password reset link. Please check your inbox and spam folder.</p>
            <Button asChild className="w-full mt-8"><Link href="/login">Back to Log In</Link></Button>
          </div>
        )}
      </div>
      <footer className="absolute bottom-6 text-slate-500"><p>Remember your password? <Link href="/login" className="font-semibold text-slate-800 hover:underline">Log In</Link></p></footer>
    </div>
  );
}
