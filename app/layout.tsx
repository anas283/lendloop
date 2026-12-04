import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { SiteFooter } from "@/components/site-footer";
import { SyncUser } from "@/components/SyncUser";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "LendLoop",
  description: "A simple place to lend, borrow, and keep good things in use.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ClerkProvider>
          <ConvexClientProvider>
            <SyncUser />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
