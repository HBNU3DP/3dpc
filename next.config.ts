import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'lab.hanbat.ac.kr'},
            { protocol: 'http', hostname: 'lab.hanbat.ac.kr'},
        ]
    }
};

export default nextConfig;
