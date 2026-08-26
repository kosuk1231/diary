import "./globals.css";

export const metadata = {
  title: "감탄일기 v2 — 온기동행 감탄위크 마라톤",
  description:
    "명륜종합사회복지관 온기동행 감탄위크 마라톤 개선 프로토타입. 인증·기관 권한 분리·설정 화면·종이 일기 입력·달성률 도장판.",
  robots: { index: false, follow: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F3D2E",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
