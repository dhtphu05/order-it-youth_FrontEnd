/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [65, 75, 85],
    remotePatterns: [{ protocol: 'https', hostname: 'img.vietqr.io' }],
  },
}

export default nextConfig
