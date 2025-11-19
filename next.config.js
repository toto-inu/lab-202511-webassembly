/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // WebAssemblyファイルを扱えるようにする
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };
    return config;
  },
};

module.exports = nextConfig;
