import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { AIJudgeNotice } from "@/components/ai-judge-notice";

export const metadata: Metadata = {
  title: "Odd One Out Daily",
  description:
    "A daily social-deduction word game where the community writes the puzzle and everyone plays detective. Spot the planted word before the reveal.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AIJudgeNotice />
        <ToastProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
