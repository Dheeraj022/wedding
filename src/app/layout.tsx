import type { Metadata, Viewport } from "next";
import { INVITATION_CONFIG } from "@/config/invitationConfig";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: INVITATION_CONFIG.site.title,
  description: INVITATION_CONFIG.site.description,
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: INVITATION_CONFIG.site.title,
    description: INVITATION_CONFIG.site.description,
    type: "website",
    images: [
      {
        url: "/media/realplaceholderimage.png",
        width: 941,
        height: 1672,
        alt: "Wedding Invitation of Dheeraj and Gitanjali",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: INVITATION_CONFIG.site.title,
    description: INVITATION_CONFIG.site.description,
    images: ["/media/realplaceholderimage.png"],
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
