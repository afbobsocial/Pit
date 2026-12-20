import type { Metadata, Viewport } from "next";
import { Bai_Jamjuree, IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const baiJamjuree = Bai_Jamjuree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bai",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-mono",
  display: "swap",
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "the pit · artyfartybob",
  description:
    "A running feed on animation, interaction and UI craft for vibe coding, written in plain English.",
  metadataBase: new URL("https://pit.artyfartybob.com"),
  icons: {
    icon: [{ url: `${basePath}/favicon.svg`, type: "image/svg+xml" }],
  },
  alternates: {
    types: {
      "application/atom+xml": `${basePath}/feed.xml`,
    },
  },
  openGraph: {
    title: "the pit · artyfartybob",
    description:
      "I’m collecting AI repos, .mds and junk overall. You’re free to take it.",
    url: "https://pit.artyfartybob.com",
    siteName: "the pit",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#070024",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${baiJamjuree.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <div className="pit-grain" aria-hidden="true" />
        <div className="pit-progress" aria-hidden="true" />
        <a className="skip-link" href="#ledger">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
