import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    root:__dirname, // 현재 디랙테로리를 root로 지정
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  reactStrictMode: true,
  images:{
    remotePatterns:[
      { protocol: 'https', hostname:'picsum.photos', pathname:'/**' },
      { protocol: 'https', hostname:'fastly.picsum.photos', pathname:'/**' },
    ]
  }
};

export default nextConfig;