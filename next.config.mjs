/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The visual layer is hand-tuned WebGL/Canvas; we don't ship an ESLint config
  // and don't want a missing-config to block production builds.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
