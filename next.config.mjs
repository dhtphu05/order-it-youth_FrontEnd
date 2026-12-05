/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: '/2027', destination: '/', permanent: true },
      { source: '/2027/gian-hang', destination: '/#gian-hang', permanent: true },
    ]
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [65, 75, 85],
    remotePatterns: [{ protocol: 'https', hostname: 'img.vietqr.io' }],
  },
}

export default nextConfig
