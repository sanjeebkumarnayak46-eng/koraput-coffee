import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KORAPUT COFFEE — From the Hills. Into Your Soul.",
  icons: {
  icon: "/images/koraput-coffee-logo.png",
 shortcut: "/images/koraput-coffee-logo.png",
apple: "/images/koraput-coffee-logo.png",
},
  verification: {
  google: "pOvrRr1FmerfbBXjmI7jeMFXWnpLThKvEl74-a9bZSc",
},
  description:
    "Single-estate shade-grown Arabica from the misty Eastern Ghats of Koraput, Odisha, India. Harvested at 900–1,200 meters, slow-dried under mountain sun, and small-batch roasted.",
  keywords: [
    "Koraput Coffee",
    "Odisha specialty coffee",
    "Eastern Ghats Arabica",
    "single-estate Indian coffee",
    "shade-grown coffee India",
  ],
};

export const viewport: Viewport = {
  themeColor: "#080604",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
    <head>
  <meta
    name="google-site-verification"
    content="pOvrRr1FmerfbBXjmI7jeMFXWnpLThKvEl74-a9bZSc"
  />
</head>
      <body className="bg-espresso-void text-ivory-parchment antialiased">
        <div className="film-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
