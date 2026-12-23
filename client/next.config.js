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
        destination: 'https://learnify-lms.duckdns.org/api/v1/:path*',
      },
    ];
  },
};

module.exports = nextConfig;