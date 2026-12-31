import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const root = path.resolve(__dirname, "../..");

// Settings and learners' records stay at the top of the repository, where they were before the app moved to apps/web.
// Next.js itself only looks in the folder it runs in. A value that is already set always wins.
const settings = path.join(root, ".env.local");
if (existsSync(settings)) process.loadEnvFile(settings);
// Empty: this app answers /api itself. Set: signing in and accounts go to the new
// backend at this address. Each feature that moves there adds its addresses to `moved`.
const backend = process.env.BACKEND_URL?.replace(/\/$/, "");

const moved = ["auth", "account", "health"];

process.env.LEARNER_STORE_DIR ||= path.join(root, ".data");

const nextConfig: NextConfig = {
  // tests use a folder of their own, so they can run beside `npm run dev`
  distDir: process.env.WEB_TEST_DIST || '.next',
  // screens show what only the new sign-in has, such as the account page
  env: { NEXT_PUBLIC_NEW_SIGN_IN: backend ? '1' : '' },
  cacheComponents: true,
  partialPrefetching: true,
  // the other workspaces of this repository are part of the app
  outputFileTracingRoot: root,
  turbopack: { root },
  // before the app's own files are looked at: any later, and fixed addresses such as /api/auth would never leave this app
  async rewrites() {
    return { beforeFiles: backend ? moved.map((m) => ({ source: `/api/${m}/:path*`, destination: `${backend}/api/${m}/:path*` })) : [], afterFiles: [], fallback: [] }
  },
  // basic protections for every page: no framing by other sites, no type guessing, no leaking links
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
        ],
      },
    ]
  },
};

export default nextConfig;
