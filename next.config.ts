import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Emits a folder of static files to ./out, served directly by Workers Static
  // Assets. No Node runtime, no Worker invocations. See wrangler.jsonc.
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
