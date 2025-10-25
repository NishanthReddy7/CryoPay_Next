import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import speakeasy from 'speakeasy';
import { getServerSession } from "next-auth/next";
import { authOptions } from '@/lib/auth';
import { ObjectId } from 'mongodb'; // Import ObjectId

// Helper to get user ID (from session is more secure after login)
async function getUserId(): Promise<string | null> {
    const session = await getServerSession(authOptions);
    // Assuming your session callback puts the DB id in session.user.id
    return session?.user?.id || null;
}
// Helper to get user Email (if needed during signup flow)
async function getUserEmailFromBody(request: Request): Promise<string | null> {
    try {
        const { email } = await request.json();
        return email;
    } catch { return null; }
}


export async function POST(request: Request) {
  try {
    const { token, email } = await request.json(); // Get code + email (needed to find user)

    if (!token || !email) {
      return NextResponse.json({ message: "Email and token are required." }, { status: 400 });
    }
    if (!/^\d{6}$/.test(token)) {
        return NextResponse.json({ message: "Invalid token format. Must be 6 digits." }, { status: 400 });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');

    // Find user by email during setup
    const user = await usersCollection.findOne({ email: email });

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    const secret = user.twoFactorSecret; // The secret stored when QR was generated

    if (!secret) {
      return NextResponse.json({ message: "2FA secret not found. Please generate QR code first." }, { status: 400 });
    }

    // Verify the token against the stored secret
    const verified = speakeasy.totp.verify({
      secret: secret,
      encoding: 'ascii',
      token: token,
      window: 1, // Allows 1 * 30sec clock drift
    });

    if (verified) {
      // Mark 2FA as enabled permanently
      await usersCollection.updateOne(
        { _id: user._id },
        { $set: { isTwoFactorEnabled: true } } // Don't clear secret for QR
      );

      // Optionally issue a final JWT or confirm success
      // If called during login, NextAuth handles final session
      // If called during setup, confirm and let user proceed
       return NextResponse.json({ message: "Authenticator app verified successfully. 2FA enabled." });

    } else {
      return NextResponse.json({ message: "The code you entered is wrong. Please check it and try again." }, { status: 400 });
    }
  } catch (error: any) {
    console.error("Verify QR API Error:", error);
    return NextResponse.json({ message: "Internal server error.", details: error.message }, { status: 500 });
  }
}
