import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JobFlow AI — Your AI-Powered Job Application Assistant",
  description:
    "Stop wasting time on repetitive job applications. JobFlow AI tailors your resume, generates cover letters, and helps you apply faster with AI.",
  keywords: [
    "AI resume builder",
    "job application assistant",
    "cover letter generator",
    "ATS resume",
    "job tracker",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
