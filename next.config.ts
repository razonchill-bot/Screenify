import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Screenify reads live seat/booking data on every request; disable static
  // cache components so all pages render dynamically against the database.
  cacheComponents: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
