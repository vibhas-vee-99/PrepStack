/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "nextrole-coach[.]vercel[.]app" }],
        destination: "https://getprepstack.vercel.app/:path*",
        permanent: true,
      },
    ];
  },
};
export default nextConfig;
