import type { Metadata, Viewport } from "next"
import { Fredoka, Nunito } from "next/font/google"
import { PwaRegister } from "@/components/pwa"
import "./globals.css"

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
  weight: ["500", "600", "700"],
})

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  weight: ["500", "600", "700", "800"],
})

export const metadata: Metadata = {
  title: {
    default: "WonderQuest",
    template: "%s · WonderQuest",
  },
  description:
    "Primary-school practice for Maths, English, and Science, themed around the things kids already love.",
  applicationName: "WonderQuest",
  appleWebApp: {
    capable: true,
    title: "WonderQuest",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
}

export const viewport: Viewport = {
  themeColor: "#FF6A3D",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}>
      <body className="min-h-full text-[#1E2430]">
        <PwaRegister />
        {children}
      </body>
    </html>
  )
}
