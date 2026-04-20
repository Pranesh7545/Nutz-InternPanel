import type { Metadata } from "next";
import "./globals.css";
import { AttendanceProvider } from "@/context/AttendanceContext";
import { SidebarProvider } from "@/context/SidebarContext";
import { LayoutWrapper } from "@/components/LayoutWrapper";

export const metadata: Metadata = {
  title: "Intern Panel Dashboard",
  description: "Modern intern management dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-slate-100 antialiased font-sans">
        <AttendanceProvider>
          <SidebarProvider>
            <LayoutWrapper>
              {children}
            </LayoutWrapper>
          </SidebarProvider>
        </AttendanceProvider>
      </body>
    </html>
  );
}
