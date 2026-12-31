import type { NextConfig } from "next";

const csp = (extra = "") => [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${extra}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  `connect-src 'self'${extra}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  compress: false, // o Traefik comprime; aqui tiraria o tamanho do download
  turbopack: { root: __dirname },
  outputFileTracingRoot: __dirname,
  serverExternalPackages: ["pg"],
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  images: { unoptimized: true },
  // o terminal do painel: o Next repassa o WebSocket. Quem libera é o ingresso de uso único, pedido com a sessão aberta.
  async rewrites() { return { beforeFiles: [{ source: "/painel/ws/:id(pty_[A-Za-z0-9]+)", destination: `${process.env.TTYAI_URL || "http://ttyai-cli:4096"}/api/pty/:id/connect` }], afterFiles: [], fallback: [] }; },
  async headers() {
    const base = [
      { key: "Content-Security-Policy", value: csp(" https://sistemas.estevamsouza.com.br") },   // o chat de atendimento, só fora do painel
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      { source: "/:path*", headers: base },
      // painel e login fora dos buscadores
      ...["/painel/:path*", "/login", "/baixar/:path*"].map((source) => ({ source, headers: [{ key: "Content-Security-Policy", value: csp() }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] })),
    ];
  },
};
export default config;
