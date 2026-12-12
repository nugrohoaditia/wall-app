import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
const font = Nunito({
    subsets: ["latin"],
    variable: "--font-nunito",
    display: "swap",
});
export const metadata: Metadata = {
    metadataBase: new URL("https://wall-app-aditia.vercel.app"),
    title: "Wall | A little space to connect",
    description: "Leave a note, share a photo, and make someone's day.",
    alternates: { canonical: "/" },
    openGraph: {
        title: "Wall | A little space to connect",
        description: "Leave a note, share a photo, and make someone's day.",
        type: "website",
        images: ["/opengraph-image"],
    },
    twitter: {
        card: "summary_large_image",
        title: "Wall | A little space to connect",
        description: "Leave a note, share a photo, and make someone's day.",
        images: ["/opengraph-image"],
    },
};
export const viewport: Viewport = { themeColor: "#2351b5" };
export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={font.variable}>
            <body>{children}</body>
        </html>
    );
}
