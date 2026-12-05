import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "./components/navbar";
import Footer from "./components/footer";
import ChristmasAtmosphere from "./components/ChristmasAtmosphere";

const geistSans = localFont({
  src: "./fonts/Geist-Latin.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const coiny = localFont({
  src: "./fonts/Coiny-Latin.woff2",
  variable: "--font-coiny",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Ramon — Little moments, lovely memories",
    template: "%s · Ramon",
  },
  description:
    "Your happy little online photobooth. Pick a layout, take a photo, and turn a little moment into a memory. No account needed.",
  icons: {
    icon: [{ url: "/ramon-flower.png?v=2", sizes: "192x192", type: "image/png" }],
    shortcut: "/favicon.ico?v=2",
    apple: [{ url: "/apple-icon.png?v=2", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#fcfaff",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${coiny.variable} antialiased`}>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        <ChristmasAtmosphere />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
