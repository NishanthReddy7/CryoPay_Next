import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import speakeasy from 'speakeasy';
import { getServerSession } from "next-auth/next"; // To get current user (optional, better for security)
import { authOptions } from '@/lib/auth'; // Adjust path if needed

// Helper to get user email (you might get this from session or request body)
async function getUserEmail(request: Request): Promise<string | null> {
    // Option 1: Get from session (more secure if called after login)
    // const session = await getServerSession(authOptions);
    // if (session?.user?.email) return session.user.email;

    // Option 2: Get from request body (less secure, use if called during signup flow)
     try {
       const { email } = await request.json();
       return email;
     } catch (e) {
       return null;
     }
}

export async function POST(request: Request) {
  try {
    // Get user identifier (e.g., email) - adjust based on your flow
    const email = await getUserEmail(request);
    if (!email) {
      return NextResponse.json({ message: "User email not provided or session invalid." }, { status: 400 });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');

    // Find the user
    const user = await usersCollection.findOne({ email });
    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    // Generate 2FA secret for authenticator app
    const secret = speakeasy.generateSecret({ length: 20, name: `CryoPay (${email})` });

    // Store the ASCII version of the secret in the user's record
    // This secret is persistent for the Authenticator App method
    await usersCollection.updateOne(
      { _id: user._id },
      { $set: { twoFactorSecret: secret.ascii } } // Store the secret needed for verification
    );

    // Return the otpauth_url for the frontend to render as a QR code
    return NextResponse.json({ otpauth_url: secret.otpauth_url });

  } catch (error: any) {
    console.error("Generate QR API Error:", error);
    return NextResponse.json({ message: "Internal server error.", details: error.message }, { status: 500 });
  }
}
