    import type { Metadata } from "next";
    import { Inter } from "next/font/google";
    import "./globals.css"; // Ensure this import is here
    import { AuthProvider } from "@/components/auth/AuthProvider";
    import { cn } from "@/lib/utils"; // Import cn utility if using font variables

    // Setup Inter font with CSS variable
    const inter = Inter({
      subsets: ["latin"],
      variable: "--font-sans", // Define the CSS variable name
    });

    export const metadata: Metadata = {
      title: "CryoPay",
      description: "Simple, Secure Crypto Payments",
    };

    export default function RootLayout({
      children,
    }: Readonly<{
      children: React.ReactNode;
    }>) {
      return (
        // Apply lang attribute to html tag
        <html lang="en" suppressHydrationWarning>
          {/*
           Apply font variable and base styles directly to the body tag.
           Ensure NO whitespace or other elements are direct children of <html>
           besides <head> (implicit) and <body>.
          */}
          <body
            className={cn(
              "min-h-screen bg-background font-sans antialiased",
              inter.variable // Apply the font variable class
            )}
          >
            <AuthProvider>{children}</AuthProvider>
          </body>
        </html>
      );
    }
    

