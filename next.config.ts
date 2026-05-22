import '@/lib/env';
import type { NextConfig } from 'next';
import { routes } from '@/lib/routes';

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async redirects() {
    return [
      {
        source: routes.root(),
        destination: routes.dashboard.workflows(),
        permanent: false
      }
    ];
  }
};

export default nextConfig;
