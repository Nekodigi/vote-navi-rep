/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    turbo: {
      resolveAlias: {
        '@': './app',
      },
    },
  },
  turbopack: {
    root: '.',
  },
}

export default nextConfig
