import type { NextConfig } from "next";

const config: NextConfig = {
  // Solo en la imagen del servidor: "next start", que usan los tests, no funciona con esta salida.
  output: process.env.NEXT_STANDALONE ? "standalone" : undefined,
  serverExternalPackages: ["@electric-sql/pglite", "pg", "web-push", "nodemailer"],
  outputFileTracingIncludes: { "/**": ["./data/rv1909.json", "./drizzle/**"] },
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default config;
