import NextAuth, { DefaultSession, DefaultUser } from "next-auth"
import { JWT, DefaultJWT } from "next-auth/jwt"

// Extend JWT type
declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string; // Add id from authorize callback
  }
}

// Extend Session type
declare module "next-auth" {
  interface Session extends DefaultSession {
    user?: { // Make user optional to align with DefaultSession but add id
      id?: string | null;
    } & DefaultSession["user"]; // Include default fields like name, email, image
  }

  // Extend User type (used in authorize callback result)
  interface User extends DefaultUser {
    id: string; // Ensure id is always part of the User object returned by authorize
    firstName?: string | null; // Add firstName if you return it from authorize
  }
}
