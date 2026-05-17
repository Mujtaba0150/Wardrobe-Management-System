import { DM_Sans, DM_Serif_Display } from "next/font/google"
import Providers from "./providers"
import "./globals.css"

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" })
const dmSerif = DM_Serif_Display({ subsets: ["latin"], weight: ["400"], variable: "--font-serif" })

export const metadata = {
    title: "AuraWear",
    description: "A responsive React frontend for AuraWear's Django backend.",
}

export default function RootLayout({ children }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${dmSans.variable} ${dmSerif.variable}`}>
                <Providers>{children}</Providers>
            </body>
        </html>
    )
}
