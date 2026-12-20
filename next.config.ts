import type { NextConfig } from 'next';

const config: NextConfig = {
  images: { qualities: [75, 90] },
  devIndicators: false,
  agentRules: false,
  // old policy addresses; each page now exists once
  redirects: async () => [['privacy-policy', 'home-furniture'], ['refund-policy', 'returns-policy-detail'], ['terms-of-service', 'terms-conditions']].map(([from, to]) => ({ source: `/policies/${from}`, destination: `/pages/${to}`, permanent: true })),
  turbopack: { root: import.meta.dirname },
};
export default config;
