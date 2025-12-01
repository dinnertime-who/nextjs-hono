import type { Metadata } from "next";
import "./globals.css";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { DesignedAlert } from "@/components/custom-ui/designed-alert/designed-alert";
import { DesignedConfirm } from "@/components/custom-ui/designed-confirm/designed-confirm";
import { Toaster } from "@/components/ui/sonner";
import { notoSansKr } from "@/config/font";
import { TanstackQueryProvider } from "@/lib/tanstack-query/provider";

export const metadata: Metadata = {
  title: "뚜비 포인트 시스템",
  description: "뚜비 포인트 시스템",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${notoSansKr.variable} ${notoSansKr.className} antialiased`}>
        <TanstackQueryProvider>
          <NuqsAdapter>{children}</NuqsAdapter>
        </TanstackQueryProvider>

        <DesignedAlert />
        <DesignedConfirm />
        <Toaster />
      </body>
    </html>
  );
}
