/** @type {import('next').NextConfig} */
module.exports = {
  async redirects() {
    return [{ source: "/anvera-nails", destination: "/", permanent: true }];
  },
};
