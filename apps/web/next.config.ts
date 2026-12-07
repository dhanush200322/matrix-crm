import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@matrix-crm/ui', '@matrix-crm/types', '@matrix-crm/validation'],
};

export default nextConfig;
