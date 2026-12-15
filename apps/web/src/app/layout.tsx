import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata= {
    title: {
        default: "Tavuno | Retail Management",
        template: "%s | Tavuno",
    },
    description:
        "Run your bussiness. Grow without limits. Tavuno helps retailers manage sales, inventory, and business operations.",
        applicationName: "Tavuno",
        appleWebApp: {
            capable: true,
            statusBarStyle: "default",
            title: "Tavern",
    },
}

interface RootLayoutProps {
    children: React.ReactNode;
}

export default function RootLayout({children}: RootLayoutProps){
    return(
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}