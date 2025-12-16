import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },

  // Configuración para Puppeteer en Railway (Next.js 16+)
  serverExternalPackages: ['puppeteer'],
};

export default nextConfig;
