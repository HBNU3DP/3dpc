import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'lab.hanbat.ac.kr'},
            { protocol: 'http', hostname: 'lab.hanbat.ac.kr'},
            { protocol: 'https', hostname: '3dpc-uploads.s3.amazonaws.com'},
            { protocol: 'https', hostname: '3dpc-uploads.s3.ap-northeast-2.amazonaws.com'},
        ]
    }
};

export default nextConfig;
