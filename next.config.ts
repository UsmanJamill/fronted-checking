import type { NextConfig } from 'next';

const config: NextConfig = {
  images: { qualities: [75, 90] },
  devIndicators: false,
  agentRules: false,
  turbopack: { root: import.meta.dirname },
};
export default config;
