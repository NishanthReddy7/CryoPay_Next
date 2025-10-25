"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from 'lucide-react';

interface EmailOtpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (token: string) => void; // Expects final JWT on success
  userEmail: string;
}

const EmailOtpModal: React.FC<EmailOtpModalProps> = ({ isOpen, onClose, onVerified, userEmail }) => {
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async () => {
     if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit code.");
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/otp/verify-email', { // Use Next.js API route
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, otp }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Verification failed.');

      console.log("Email OTP Verification successful:", data);
      // Assuming verify-email returns the final JWT or confirmation
       if (data.token) { onVerified(data.token); }
       else { onVerified("success"); }
      onClose();
      setOtp('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setOtp(e.target.value);
  };

   const handleClose = () => {
      setOtp(''); setError(''); setIsLoading(false); onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Check Your Email</DialogTitle>
          <DialogDescription>Enter the 6-digit code sent to {userEmail}.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <Input placeholder="123456" className="text-center text-2xl tracking-widest h-12" maxLength={6} value={otp} onChange={handleInputChange} aria-label="Enter 6-digit code"/>
          {error && <p className="text-sm text-red-600 text-center">{error}</p>}
          <Button onClick={handleVerify} className="w-full" disabled={isLoading || otp.length !== 6}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Verify Code
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmailOtpModal;
