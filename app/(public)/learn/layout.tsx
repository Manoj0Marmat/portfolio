import type { Metadata } from "next";
import { Noto_Sans_Devanagari } from "next/font/google";
import { LearnNav } from "@/components/learn/LearnNav";
import { LEARN_PUBLIC } from "@/lib/site";
import "./learn.css";

// The site loads Geist (Latin only); Marathi and Hindi terms need Devanagari.
const deva = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-deva",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Code Katta", template: "%s · Code Katta" },
  description:
    "Every C# collection member and T-SQL feature, animated with everyday Maharashtra scenes, with the story of who invented it and drills for notepad interviews.",
  robots: LEARN_PUBLIC ? undefined : { index: false, follow: false },
};

export default function LearnLayout({ children }: LayoutProps<"/learn">) {
  return (
    <main className={`learn ${deva.variable} pb-10`}>
      <LearnNav />
      {children}
    </main>
  );
}
