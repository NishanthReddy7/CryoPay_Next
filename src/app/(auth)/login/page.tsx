"use client"; // Needs to be a client component for state and hooks

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation'; // Use App Router's router
import { signIn } from "next-auth/react"; // Use NextAuth's signIn
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Mail, Lock, Eye, EyeOff, Wallet, Loader2 } from 'lucide-react';
import CryoPayLogo from '@/components/shared/CryoPayLogo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token2FA, setToken2FA] = useState(''); // For 2FA step
  const [needs2FA, setNeeds2FA] = useState(false); // State to show 2FA input
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Use NextAuth's signIn function
      const result = await signIn('credentials', {
        redirect: false, // Don't redirect automatically, handle response manually
        email: email,
        password: password,
        token: needs2FA ? token2FA : undefined, // Include 2FA token if needed
      });

      if (result?.error) {
          // Check if the error indicates 2FA is required
          try {
              const errorData = JSON.parse(result.error);
              if (errorData.code === '2FA_REQUIRED') {
                  setNeeds2FA(true); // Show the 2FA input field
                  setError(errorData.message); // Inform user
              } else {
                 setError(errorData.message || 'Invalid credentials.');
              }
          } catch (e) {
             // If error is not JSON, display it directly
              setError(result.error || 'Invalid credentials.');
          }
      } else if (result?.ok) {
        // Sign-in successful
        console.log('Login successful via NextAuth');
        router.push('/dashboard'); // Redirect to dashboard
      } else {
        // Other unexpected error
         setError('An unexpected error occurred during login.');
      }
    } catch (err: any) {
      console.error("Login page fetch/signIn error:", err);
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      <header className="absolute top-8"><CryoPayLogo /></header>
      <div className="w-full max-w-md bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
        <div className="text-center mb-8"><h1 className="text-3xl font-bold tracking-tighter text-slate-900">Welcome Back</h1><p className="text-slate-500 mt-2">Log in to your CryoPay account.</p></div>
        {error && <div className={`p-3 rounded-md mb-4 text-sm ${needs2FA ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'}`}>{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          {!needs2FA && (
            <>
              <div className="space-y-2"><Label htmlFor="email">Email Address</Label><div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" /><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div></div>
              <div className="space-y-2"><div className="flex justify-between items-center"><Label htmlFor="password">Password</Label><Link href="/forgot-password" className="text-sm text-slate-500 hover:underline">Forgot Password?</Link></div><div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" /><Input id="password" type={passwordVisible ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" onClick={() => setPasswordVisible(!passwordVisible)} className="absolute right-3 top-1/2 -translate-y-1/2">{passwordVisible ? <EyeOff /> : <Eye />}</button></div></div>
            </>
          )}

           {needs2FA && (
                <div className="space-y-2">
                    <Label htmlFor="token2FA">Authenticator Code</Label>
                    <Input
                        id="token2FA"
                        type="text"
                        maxLength={6}
                        placeholder="123456"
                        className="text-center text-lg tracking-widest"
                        value={token2FA}
                        onChange={(e) => setToken2FA(e.target.value)}
                    />
                </div>
            )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Processing...' : (needs2FA ? 'Verify Code & Log In' : 'Log In')}
          </Button>
        </form>
        <div className="flex items-center my-6"><Separator className="flex-1" /><span className="mx-4 text-xs text-slate-400">OR</span><Separator className="flex-1" /></div>
        <Button asChild variant="outline" className="w-full"><Link href="/signup-non-custodial"><Wallet className="w-5 h-5 mr-2" />Connect with Wallet</Link></Button>
      </div>
      <footer className="absolute bottom-6 text-slate-500"><p>Don't have an account? <Link href="/onboarding" className="font-semibold text-slate-800 hover:underline">Sign Up</Link></p></footer>
    </div>
  );
}
