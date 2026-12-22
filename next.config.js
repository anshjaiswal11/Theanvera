/** @type {import('next').NextConfig} */
module.exports = {
  async headers() {
    return [{ source: "/checkout", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  async redirects() {
    return [
      // The storefront owns the cart and session. Only the payment page uses the approved www host.
      { source: "/:path((?!razorpay$).*)", has: [{ type: "host", value: "www\\.theanvera\\.in" }], destination: "https://theanvera.in/:path*", permanent: true },
      { source: "/anvera-nails", destination: "/", permanent: true },
    ];
  },
};
