"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { QRCode } from 'qrcode.react';
import { Loader2 } from 'lucide-react';

interface TwoFactorAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (token: string) => void; // Expects final JWT on success
  otpAuthUrl: string;
  userEmail: string; // Needed to call verification API
}

const TwoFactorAuthModal: React.FC<TwoFactorAuthModalProps> = ({ isOpen, onClose, onVerified, otpAuthUrl, userEmail }) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async () => {
    if (!/^\d{6}$/.test(verificationCode)) {
      setError("Please enter a valid 6-digit code.");
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/otp/verify-qr', { // Use Next.js API route
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, token: verificationCode }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Verification failed.');

      console.log("QR 2FA Verification successful:", data);
      // Assuming verify-qr returns the final JWT or confirmation
      // If it returns a JWT:
       if (data.token) { onVerified(data.token); }
       else {
           // If it just confirms success, maybe trigger a session update or rely on middleware
           onVerified("success"); // Indicate success, parent might handle session
       }
      onClose();
      setVerificationCode('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    setVerificationCode(e.target.value);
  };

  const handleClose = () => {
      setVerificationCode(''); setError(''); setIsLoading(false); onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set Up Authenticator App</DialogTitle>
          <DialogDescription>Scan QR, then enter the 6-digit code.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-4">
          {otpAuthUrl ? <div className="p-4 bg-white rounded-lg"><QRCode value={otpAuthUrl} size={192} level="H"/></div> : <p className="text-red-600">QR Code URL not available.</p>}
          <div className="w-full space-y-2">
            <Input placeholder="123456" className="text-center text-2xl tracking-widest h-12" maxLength={6} value={verificationCode} onChange={handleInputChange} aria-label="Enter 6-digit code"/>
            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
          </div>
          <Button onClick={handleVerify} className="w-full" disabled={isLoading || verificationCode.length !== 6}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Verify & Enable
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TwoFactorAuthModal;
