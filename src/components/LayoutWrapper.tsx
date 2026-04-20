"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";
  const isVerifyPage = pathname?.startsWith("/verify/");
  const isCertificatePage = pathname?.endsWith("/certificate");

  if (isLoginPage || isVerifyPage || isCertificatePage) {
    return <main className="flex-1 overflow-y-auto w-full">{children}</main>;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 lg:ml-72 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
