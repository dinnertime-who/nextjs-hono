import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker 최적화를 위한 standalone 출력 모드
  output: "standalone",

  // 이미지 최적화 설정
  images: {
    formats: ["image/avif", "image/webp"],
    // 외부 이미지 허용설정 (CSP 정책 적용)
    // hostname을 *안전하게 제한할 필요 있음*
    remotePatterns: [{ protocol: "https", hostname: process.env.NEXT_PUBLIC_R2_HOSTNAME ?? "**" }],
  },

  // 콘솔 로깅 설정
  compiler: {
    removeConsole: false,
  },

  // 브라우저 소스맵 비활성화
  productionBrowserSourceMaps: false,

  // 타입 라우트 설정
  typedRoutes: true,

  // 리액트 컴파일러 설정
  reactCompiler: true,

  experimental: {
    // 서버 소스맵 비활성화
    serverSourceMaps: false,
  },
};

export default nextConfig;
