/** @type {import('next').NextConfig} */
const nextConfig = {
    // Dynamic hosting on Vercel requires removing 'export' output
    // Enable this if you want to use Gemini synthesis via API routes
    /*
    output: 'export',
    distDir: 'dist',
    */
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },
};

module.exports = nextConfig;
