/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  // Primeira versão: o build não trava por tipos; remover quando rodarmos `tsc` localmente.
  typescript: { ignoreBuildErrors: true },
};
export default nextConfig;
