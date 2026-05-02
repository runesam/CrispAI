import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CrispAI - AI Image Enhancement",
  description:
    "Enhance any image to 4K quality instantly using AI. Upload up to 5 images and let Gemini do the rest.",
  keywords: ["image enhancement", "AI upscale", "4K", "image quality", "Gemini AI"],
  openGraph: {
    title: "CrispAI - AI Image Enhancement",
    description: "Enhance any image to 4K quality instantly using AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
