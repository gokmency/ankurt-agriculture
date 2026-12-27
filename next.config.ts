import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  outputFileTracingRoot: process.cwd(),
  images: { unoptimized: true },
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // Türkçe ve İngilizce için iki ayrı kök yerleşim olduğundan 404 sayfası ayrı dosyada durur.
  experimental: { globalNotFound: true },
};

export default nextConfig;
