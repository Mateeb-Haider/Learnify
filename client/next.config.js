/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ["res.cloudinary.com", "images.unsplash.com", "encrypted-tbn0.gstatic.com", "randomuser.me"],
  },
  // Disable font optimization to skip fetching
  optimizeFonts: false,
  async rewrites() {
    return [
      {
        // Everything under /api goes to the backend EXCEPT /api/auth/*, which is
        // NextAuth (Google/GitHub sign-in) running inside this Next.js app.
        source: '/api/:path((?!auth/).*)',
        // Backend base URL, e.g. https://learnify-server.vercel.app/api/v1
        destination: `${process.env.API_PROXY_TARGET || 'https://learnify-lms.duckdns.org/api/v1'}/:path`,
      },
    ];
  },
};

module.exports = nextConfig;