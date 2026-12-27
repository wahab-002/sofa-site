/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Live product photos (Supabase Storage bucket product-photos).
      {
        protocol: "https",
        hostname: "dguwnkkpvzdsneocnrqn.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "sofa-site.vercel.app" },
      { protocol: "https", hostname: "thesofahub.co.uk" },
      { protocol: "https", hostname: "www.thesofahub.co.uk" },
    ],
  },
};
module.exports = nextConfig;
