import { Analytics } from "@vercel/analytics/react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { getSettings } from "@/lib/db/queries";
const SITE_NAME = "Manoj Marmat";
const SITE_DESC =
  "Software engineer at RIB Software working on .NET Core and SQL Server performance. Projects, engineering notes and photography.";

export async function generateMetadata(): Promise<Metadata> {
  const settings=await getSettings();
  const title=settings.siteTitle || SITE_NAME;
  const description=settings.seoDescription || SITE_DESC;
  return {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "https://manoj-marmat.vercel.app")),
  title: {
    default: `${title} — .NET & SQL Server`,
    template: `%s — ${SITE_NAME}`,
  },
  description,
  openGraph: {
    title: `${title} — .NET & SQL Server`,
    description,
    type: "website",
  },
};

}
export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="bg-background text-foreground min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
