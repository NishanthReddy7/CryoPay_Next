// Use the default export pattern for NextAuth middleware
export { default } from "next-auth/middleware"

// Apply middleware only to protected routes
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/secure-wallet',
  ],
};

