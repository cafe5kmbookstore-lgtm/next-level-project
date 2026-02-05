import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSansKR = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "넥스트 레벨 | 7일 행동 지시서",
  description:
    "30개의 날카로운 질문을 통해 당신의 성장을 가로막는 병목을 진단하고, 오키로가 제안하는 개인화 로드맵을 받아보세요.",
  openGraph: {
    title: "넥스트 레벨 | 7일 행동 지시서",
    description:
      "더 나은 삶을 원하지만, 무엇부터 할지 모르는 당신을 위한 AI 진단 서비스",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${notoSansKR.variable} antialiased`}>{children}</body>
    </html>
  );
}
