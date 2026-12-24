/** @type {import('next').NextConfig} */
const isGithubActions = process.env.GITHUB_ACTIONS === "true";
const repoName = process.env.GITHUB_REPOSITORY
    ? process.env.GITHUB_REPOSITORY.split("/")[1]
    : "EvidenceSynthesis";
const basePath = isGithubActions ? `/${repoName}` : "";

const nextConfig = {
    output: "export",
    distDir: "dist",
    basePath,
    assetPrefix: basePath || undefined,
    trailingSlash: true,
    images: {
        unoptimized: true,
    },
    env: {
        NEXT_PUBLIC_BASE_PATH: basePath,
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true,
    },
};

module.exports = nextConfig;
