import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@cineboard/api', '@cineboard/db', '@cineboard/validators'],
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
