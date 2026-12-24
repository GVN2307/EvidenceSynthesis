import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-sans",
    weight: ["400", "500", "600", "700"],
});

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    variable: "--font-display",
    weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
    subsets: ["latin"],
    variable: "--font-mono",
    weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
    title: "EvidenceSynthesis — So no research becomes fragmented.",
    description: "Analyze multiple research papers, detect contradictions, and synthesize evidence with transparent confidence scoring.",
};

export const viewport: Viewport = {
    themeColor: "#050505",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className={`dark ${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
            <body className="font-sans bg-[#050505] text-ink antialiased min-h-screen relative">
                <div className="chronis-stars" aria-hidden="true" />
                <div className="chronis-haze" aria-hidden="true" />
                <div className="relative z-10">
                    <Providers>{children}</Providers>
                </div>
            </body>
        </html>
    );
}
