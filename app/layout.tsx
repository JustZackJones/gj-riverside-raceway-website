import type { Metadata } from "next";
import SiteHeader from '@/components/site/site.header'
import SiteFooter from '@/components/site/site.footer'
import { about, linkPreview } from '@/content/content'
import "./globals.css";

export const metadata: Metadata = {
  // Link previews need full addresses, so this goes in front of the image's path
  metadataBase: new URL(about.siteUrl),
  title: linkPreview.title,
  description: linkPreview.description,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: about.name,
    title: linkPreview.title,
    description: linkPreview.description,
    images: [linkPreview.image],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="stylesheet" 
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" 
          integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA==" 
          crossOrigin="anonymous" referrerPolicy="no-referrer" />
        <link rel="icon" type="image/png" href="/images/racing-flag-icon.png" />
      </head>
      <body className="flex flex-col min-h-screen h-full">
        <SiteHeader/>
        <main className="flex-1 w-full">
          {children}
        </main>
        <SiteFooter/>
      </body>
    </html>
  );
}