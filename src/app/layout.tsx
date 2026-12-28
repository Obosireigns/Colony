import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { introScript } from "@/lib/intro";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: "600",
});

export const metadata: Metadata = {
  title: "Colony | Projects, people and clients in one workspace",
  description: "Turn a rough idea into a plan, then run the work, the team and the clients from one workspace. Designed and built by Rejoice Obosi.",
  openGraph: { type: "website", siteName: "Colony" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    /* introScript changes <html>, and browser extensions can change <body>.
       Neither is an error in the page, so React leaves them alone. */
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col bg-background font-sans text-text-primary"
      >
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        {children}
      </body>
    </html>
  );
}
