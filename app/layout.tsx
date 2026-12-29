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
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          (function () {
            if (/^\\/admin(?:\\/|$)/.test(location.pathname)) return;
            var h = new Date().getHours(), day = h >= 6 && h < 19;
            try {
              var theme = localStorage.getItem("portfolio:theme");
              if (theme === "Day" || theme === "Night") day = theme === "Day";
              else {
                var last = JSON.parse(sessionStorage.getItem("portfolio:sky"));
                if (last && last.until > Date.now() && typeof last.daylight === "boolean")
                  day = last.daylight;
              }
            } catch {}
            document.documentElement.dataset.light = day ? "day" : "night";
          })();
        ` }} />
      </head>
      <body className="bg-background text-foreground min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
