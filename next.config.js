/** @type {import('next').NextConfig} */
module.exports = {
  async headers() {
    return [{ source: "/checkout", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  async redirects() {
    return [
      { source: "/:path*", has: [{ type: "host", value: "www\\.theanvera\\.in" }], destination: "https://theanvera.in/:path*", permanent: true },
      { source: "/anvera-nails", destination: "/", permanent: true },
    ];
  },
};
