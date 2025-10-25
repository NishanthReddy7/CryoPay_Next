import { NextResponse } from 'next/server';
import clientPromise, { getDb } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { ethers } from 'ethers';
import { encrypt } from '@/lib/crypto'; // Use our encrypt function

export async function POST(request: Request) {
  try {
    const { firstName, lastName, email, password } = await request.json();

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ message: "Missing required fields." }, { status: 400 });
    }

    const db = await getDb();
    const usersCollection = db.collection('users');

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "Email already exists." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const wallet = ethers.Wallet.createRandom();
    const encryptedPrivateKey = encrypt(wallet.privateKey); // Use encryption helper

    const newUser = {
      firstName,
      lastName,
      email,
      passwordHash,
      walletAddress: wallet.address,
      encryptedPrivateKey,
      twoFactorSecret: null, // For QR code secret (ASCII)
      twoFactorExpiry: null, // For Email/SMS OTP expiry
      isTwoFactorEnabled: false,
      createdAt: new Date(),
    };

    const result = await usersCollection.insertOne(newUser);

    // Don't issue JWT here, let NextAuth handle it on login
    // Return necessary data for the next step (Secure Wallet)
    return NextResponse.json({
      message: "Account created successfully.",
      userId: result.insertedId.toString(),
      walletAddress: wallet.address,
      privateKey: wallet.privateKey, // Only time this is sent
      email: email,
    }, { status: 201 });

  } catch (error: any) {
    console.error("Signup API Error:", error);
    return NextResponse.json({ message: "Internal server error.", details: error.message }, { status: 500 });
  }
}
