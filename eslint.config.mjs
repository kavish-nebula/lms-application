import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** Who may use what (specs/001-platform-baseline/research.md, R-03). */
const only = (files, patterns) => ({ files, rules: { "no-restricted-imports": ["error", { patterns }] } });

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { settings: { next: { rootDir: "apps/web/" } } },
  only(
    ["packages/shared/src/**/*.ts"],
    [{ regex: "^(?!\\.{1,2}/)|\\.\\./\\.\\.", message: "The shared package uses nothing outside itself: no network, database, files or other workspaces." }],
  ),
  only(
    ["apps/web/**/*.{ts,tsx}"],
    [{ group: ["@knowlab/db", "@knowlab/db/*", "@knowlab/api", "@knowlab/worker"], message: "The web app reaches the backend over HTTP only." }],
  ),
  only(
    ["apps/web/components/**/*.{ts,tsx}"],
    [{ group: ["@knowlab/shared/clean", "@/lib/server/*", "@knowlab/db", "@knowlab/db/*"], message: "This belongs on the server, not in the browser." }],
  ),
  globalIgnores(["**/.next/**", "**/dist/**", "**/next-env.d.ts"]),
]);

export default eslintConfig;
