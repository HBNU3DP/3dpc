import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	output: 'standalone',
	images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'lab.hanbat.ac.kr'},
            { protocol: 'http', hostname: 'lab.hanbat.ac.kr'},
            { protocol: 'https', hostname: '3dpc-uploads.s3.amazonaws.com'},
            { protocol: 'https', hostname: '3dpc-uploads.s3.ap-northeast-2.amazonaws.com'},
            { protocol: 'https', hostname: 'pbvhpappvmrptkigsnoj.supabase.co', pathname: '/storage/v1/object/public/**'},
        ]
    },
	// CSS 캐시 무효화
	generateBuildId: async () => {
		return `build-${Date.now()}`
	}
};

export default nextConfig;
