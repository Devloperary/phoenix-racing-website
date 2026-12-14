// Lint rules for the site: Next.js's recommended set (Core Web Vitals) plus its TypeScript rules.
// Run with `npm run lint`.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", ".claude/**", "node_modules/**", ".scratch/**", "next-env.d.ts", "public/**", "assets/**", "photos/**"]),
]);
