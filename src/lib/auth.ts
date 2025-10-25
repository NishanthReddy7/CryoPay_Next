import type { NextAuthOptions, User as NextAuthUser } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import clientPromise, { getDb } from '@/lib/db';
import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';

// Extend the NextAuth User type if you need more fields from your DB
interface UserProfile extends NextAuthUser {
    id: string;
    firstName?: string | null;
    isTwoFactorEnabled?: boolean;
    // Add other fields you might need in the session/token
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        token: { label: "2FA Token", type: "text", optional: true } // For 2FA step
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password required');
        }

        const db = await getDb();
        const usersCollection = db.collection('users');

        const user = await usersCollection.findOne({ email: credentials.email });

        if (!user) {
          console.log("Authorize: User not found");
          throw new Error('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.passwordHash);

        if (!isPasswordValid) {
          console.log("Authorize: Password invalid");
          throw new Error('Invalid credentials');
        }

        // --- 2FA Check during Login ---
        if (user.isTwoFactorEnabled) {
            if (!credentials.token) {
                // If 2FA is enabled but no token provided, signal frontend to ask for it
                console.log("Authorize: 2FA enabled, token required");
                // Throwing a specific error or returning an object to indicate 2FA needed
                throw new Error(JSON.stringify({ code: '2FA_REQUIRED', message: 'Two-factor authentication required.' }));
            }

            // Verify the 2FA token provided
            const verified = speakeasy.totp.verify({
              secret: user.twoFactorSecret, // Assumes QR secret is stored directly for TOTP apps
              encoding: 'ascii',
              token: credentials.token,
              window: 1,
            });

            if (!verified) {
                console.log("Authorize: 2FA token invalid");
                throw new Error('Invalid two-factor authentication code.');
            }
            console.log("Authorize: 2FA token verified successfully");
        }
        // --- End 2FA Check ---

        // If password is valid and 2FA passed (or wasn't required)
        console.log("Authorize: Authentication successful");
        return {
          id: user._id.toString(), // Use MongoDB _id
          email: user.email,
          name: user.firstName, // Use firstName for name in session
          // Add any other user properties you want in the session token
        } as UserProfile; // Cast to your extended user type
      }
    })
  ],
  session: {
    strategy: 'jwt', // Use JSON Web Tokens for session
  },
  callbacks: {
    // Include user ID and name in the JWT token
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name; // name comes from authorize 'name' field
      }
      return token;
    },
    // Include user ID and name in the session object
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.name = token.name; // Reflect name in session
      }
      return session;
    },
  },
  pages: {
    signIn: '/login', // Redirect to /login if authentication is required
    error: '/login', // Redirect to /login on error (e.g., invalid credentials)
  },
  secret: process.env.NEXTAUTH_SECRET, // Use the secret from .env.local
};
