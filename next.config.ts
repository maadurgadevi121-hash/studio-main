import type {NextConfig} from 'next';
// Require webpack at runtime to avoid type resolution issues in this workspace
// (webpack is provided by the Next.js toolchain during build).
// eslint-disable-next-line @typescript-eslint/no-var-requires
const webpack = require('webpack');

// Avoid strict NextConfig typing here because the local Next.js types used in
// this workspace may not include newer top-level keys (e.g. `eslint`). Using
// type inference lets us keep those options without a type error from tsc.
const nextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    // Allow production builds to complete even if ESLint reports errors.
    ignoreDuringBuilds: true,
  },
  turbopack: {
    resolveAlias: {
      // Ensure Turbopack uses the project root
      root: __dirname,
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },

  webpack(config: any, {isServer}: {isServer: boolean}) {
      // Only ignore @opentelemetry modules for the client bundle. Server builds
      // need the real modules at runtime; ignoring them breaks server execution.
      if (!isServer) {
        config.plugins = config.plugins || [];
        config.plugins.push(new webpack.IgnorePlugin({resourceRegExp: /@opentelemetry\//}));

        // Provide fallbacks for Node built-ins that some telemetry libs reference
        // (mainly to avoid client-side resolution attempts).
        config.resolve = config.resolve || {};
        config.resolve.fallback = {
          ...(config.resolve.fallback || {}),
          fs: false,
          path: false,
          os: false,
          net: false,
        };
      }

      // Silence the specific dynamic-require warning raised by OpenTelemetry
      // instrumentation code during webpack analysis. This prevents build logs
      // from being noisy while keeping the server-side modules intact.
      config.ignoreWarnings = config.ignoreWarnings || [];
      config.ignoreWarnings.push({module: /@opentelemetry\/instrumentation/});

      return config;
  }
};

export default nextConfig;
