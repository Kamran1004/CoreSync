import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 静态导出：打包为纯 HTML/CSS/JS，可直接放入 Spring Boot 的 static 目录
  output: "export",
  // 图片不使用 Next.js 优化（静态导出不支持）
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
