import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import StudioShell from "@/components/StudioShell";

export const metadata: Metadata = {
  title: "Marketing Solution · Content Studio",
  description: "4-Agent Content Studio, Universal Chat & Brand Knowledge",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <StoreProvider>
          <StudioShell>{children}</StudioShell>
        </StoreProvider>
      </body>
    </html>
  );
}
