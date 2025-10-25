import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import speakeasy from 'speakeasy';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { SESClient, SendRawEmailCommand } from "@aws-sdk/client-sesv2";
import { fromEnv } from "@aws-sdk/credential-providers"; // To load AWS creds

const sesClient = new SESClient({
    region: process.env.AWS_REGION!,
    credentials: fromEnv(), // Load credentials from environment variables
});

const fromEmail = process.env.SES_FROM_EMAIL;

export async function POST(request: Request) {
  if (!fromEmail) {
      console.error("SES_FROM_EMAIL environment variable not set.");
      return NextResponse.json({ message: "Email service not configured." }, { status: 500 });
  }
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ message: "Email is required." }, { status: 400 });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');

    // Verify user exists
    const user = await usersCollection.findOne({ email });
    if (!user) {
        // Don't reveal if email exists, just log and return success-like message
        console.log(`Attempt to send OTP to non-existent email: ${email}`);
        return NextResponse.json({ message: "If your email is registered, you will receive an OTP." });
    }

    // Generate a temporary 6-digit OTP
    const otp = speakeasy.totp({
      secret: speakeasy.generateSecret({ length: 20 }).base32, // Temp secret for OTP generation
      encoding: 'base32',
      step: 300, // Valid for 5 minutes
      digits: 6
    });

    const otpHash = await bcrypt.hash(otp, 10);
    const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 mins expiry

    // Store hash and expiry in DB, replacing any previous OTP secret
    await usersCollection.updateOne(
        { _id: user._id },
        { $set: { twoFactorSecret: otpHash, twoFactorExpiry: expiry } }
    );

    // --- Send Email using Nodemailer + AWS SES Transport ---
    const transporter = nodemailer.createTransport({
        SES: { ses: sesClient, aws: { SendRawEmailCommand } }
    });

    const mailOptions = {
        from: fromEmail,
        to: email,
        subject: 'Your CryoPay Verification Code',
        text: `Your CryoPay verification code is: ${otp}\nThis code will expire in 5 minutes.`,
        html: `<p>Your CryoPay verification code is: <strong>${otp}</strong></p><p>This code will expire in 5 minutes.</p>`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email OTP sent successfully to ${email}`);

    return NextResponse.json({ message: "OTP sent to your email." });

  } catch (error: any) {
    console.error("Send Email OTP API Error:", error);
    return NextResponse.json({ message: "Failed to send OTP email.", details: error.message }, { status: 500 });
  }
}
