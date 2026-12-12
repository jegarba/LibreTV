import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import fs from 'node:fs';
import path from 'node:path';

/** Version comes from package.json only; injected at build time as APP_VERSION (used by /api/status) */
function readAppVersion(): string {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')) as {
      version?: string;
    };
    return pkg.version || '0.0.0';
  } catch {
    return '0.0.0';
  }
}

const nextConfig: NextConfig = {
  // standalone output is only used by the Docker image (DOCKER_BUILD=1);
  // local `next start` is unsupported in standalone mode, so switch on the env
  output: process.env.DOCKER_BUILD === '1' ? 'standalone' : undefined,
  reactStrictMode: true,
  env: { APP_VERSION: readAppVersion() },
  // Upstream hosts (scraper sites, Douban) are user-configured at runtime and
  // cannot be enumerated at build time, so image optimisation is off and <img> is used
  images: { unoptimized: true },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
