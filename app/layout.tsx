import type { Metadata } from "next";
import "./globals.css";
import { Libre_Baskerville } from "next/font/google";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "radix-ui/tooltip";
import { Toaster } from "sonner";
import { ThemeProvider } from "../components/theme/theme-provider";

const libreBaskerville = Libre_Baskerville({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "FixItNow | Home Services Marketplace",
  description: "Book trusted home service professionals for repairs, maintenance, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full antialiased", "font-sans", libreBaskerville.variable)}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <TooltipProvider>
            <Toaster richColors position="top-right" />
            {children}
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
