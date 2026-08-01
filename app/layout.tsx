import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { ConditionalShell } from "@/components/providers/conditional-shell";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { Toaster } from "sonner";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "P2C Growth LTD",
  description: "Modern booking, CRM, and professional partner coordination systems.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={jakarta.className}>
        <LocaleProvider>
          <SmoothScroll>
            <ConditionalShell>
              {children}
            </ConditionalShell>
            <Toaster richColors position="top-right" />
          </SmoothScroll>
        </LocaleProvider>
      </body>
    </html>
  );
}
