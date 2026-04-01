import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kubeconfig Viewer",
  description: "View, rename, and delete Kubernetes contexts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jetbrainsMono.variable} h-full antialiased`}
      style={{ fontFamily: "var(--font-geist-mono), monospace" }}
    >
      <body className="min-h-full flex flex-col noise-overlay">
        {children}
        <Toaster
          theme="light"
          toastOptions={{
            style: {
              background: "white",
              border: "1px solid oklch(0.90 0.005 260)",
              color: "oklch(0.15 0.01 260)",
            },
          }}
        />
      </body>
    </html>
  );
}
