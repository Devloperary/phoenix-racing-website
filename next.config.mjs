// What the browser may load. Everything comes from the site itself; the 3D scenes also need blob: files and WebAssembly
// (the model decoder). Next.js puts its page data in inline scripts, so those stay allowed.
const policy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "connect-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const security = [
  { key: "Content-Security-Policy", value: policy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Photos, video and 3D: kept for a day, then shown at once while the browser fetches a newer one. Only on Vercel, so a photo
// you replace shows straight away on your own computer.
const files = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    if (process.env.NODE_ENV !== "production") return []; // `npm run dev` needs more than this policy allows
    const rules = [{ source: "/:path*", headers: security }];
    if (process.env.VERCEL) rules.push({ source: "/:dir(images|models|media|brand|blueprint)/:path*", headers: files });
    return rules;
  },
};
export default nextConfig;
