import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb'; // Import ObjectId

export async function POST(request: Request) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json({ message: "Email and OTP are required." }, { status: 400 });
    }
     if (!/^\d{6}$/.test(otp)) {
        return NextResponse.json({ message: "Invalid OTP format. Must be 6 digits." }, { status: 400 });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');

    const user = await usersCollection.findOne({ email });
    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    const hashedOtp = user.twoFactorSecret; // For email OTP, this stores the hash
    const expiry = user.twoFactorExpiry;

    if (!hashedOtp || !expiry) {
      return NextResponse.json({ message: "No OTP found or it has expired. Please request one." }, { status: 400 });
    }
    if (new Date() > new Date(expiry)) {
      // Clear expired OTP
      await usersCollection.updateOne({ _id: user._id }, { $set: { twoFactorSecret: null, twoFactorExpiry: null } });
      return NextResponse.json({ message: "OTP has expired. Please request a new one." }, { status: 400 });
    }

    const isOtpValid = await bcrypt.compare(otp, hashedOtp);

    if (isOtpValid) {
      // OTP valid: Mark 2FA as enabled and clear OTP fields
      await usersCollection.updateOne(
        { _id: user._id },
        { $set: { isTwoFactorEnabled: true, twoFactorSecret: null, twoFactorExpiry: null } }
      );

      // NOTE: In this flow, we don't issue a JWT here.
      // The JWT is typically issued AFTER the primary login succeeds,
      // OR if this is part of the initial setup, the frontend proceeds.
      // If used for login 2FA step, the login API would issue the final JWT.
      return NextResponse.json({ message: "Email OTP verified successfully. 2FA enabled." });

    } else {
      return NextResponse.json({ message: "Invalid OTP code." }, { status: 400 });
    }
  } catch (error: any) {
    console.error("Verify Email OTP API Error:", error);
    return NextResponse.json({ message: "Internal server error.", details: error.message }, { status: 500 });
  }
}
