// This file handles all NextAuth.js authentication flows (login, session, etc.)
import NextAuth from "next-auth"
import { authOptions } from "@/lib/auth" // Import your auth configuration

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
