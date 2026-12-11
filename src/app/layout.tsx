import type { Metadata, Viewport } from "next";
import { INVITATION_CONFIG } from "@/config/invitationConfig";
import "./globals.css";

export const metadata: Metadata = {
  title: INVITATION_CONFIG.site.title,
  description: INVITATION_CONFIG.site.description,
  openGraph: {
    title: INVITATION_CONFIG.site.title,
    description: INVITATION_CONFIG.site.description,
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="intro-locked">{children}</body>
    </html>
  );
}
