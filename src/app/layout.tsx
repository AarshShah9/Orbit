import "~/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

import { TRPCReactProvider } from "~/trpc/react";
import { ToastProvider } from "~/app/_components/ui/toast-provider";

export const metadata: Metadata = {
  title: "Orbit",
  description: "The Future of Networking",
  icons: [{ rel: "icon", url: "/orbit-logo.svg" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${geist.variable}`}>
        <body>
          <ToastProvider>
            <TRPCReactProvider>{children}</TRPCReactProvider>
          </ToastProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
