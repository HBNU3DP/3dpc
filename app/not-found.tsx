'use client';

import Link from 'next/link';
import { Container } from '@/shared/ui/container';

export default function NotFound() {
	return (
		<Container className="min-h-[60vh] flex flex-col items-center justify-center py-20">
			<div className="text-center">
				<div className="mb-6">
					<span className="text-text-point text-16 lg:text-20 xl:text-24">PAGE NOT FOUND</span>
				</div>

				<h1 className="text-[120px] md:text-[180px] lg:text-[220px] font-bold text-[#039CB9] leading-none mb-4">
					404
				</h1>

				<div className="mb-8">
					<h2 className="text-24 md:text-30 lg:text-36 text-semibold text-text-default mb-3">
						페이지를 찾을 수 없습니다
					</h2>
					<p className="text-text-description text-14 md:text-16 lg:text-18 max-w-md mx-auto">
						요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.
						<br />
						주소를 다시 확인해 주세요.
					</p>
				</div>

				<div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
					<Link
						href="/"
						className="inline-flex items-center gap-2 px-8 py-4 bg-[#039CB9] text-white rounded-lg text-16 font-medium hover:bg-[#02545E] transition-colors"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="20"
							height="20"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
							<polyline points="9 22 9 12 15 12 15 22" />
						</svg>
						메인페이지로 이동
					</Link>

					<button
						onClick={() => window.history.back()}
						className="inline-flex items-center gap-2 px-8 py-4 border border-[#039CB9] text-[#039CB9] rounded-lg text-16 font-medium hover:bg-[#039CB9] hover:text-white transition-colors"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="20"
							height="20"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<line x1="19" y1="12" x2="5" y2="12" />
							<polyline points="12 19 5 12 12 5" />
						</svg>
						이전 페이지
					</button>
				</div>

				<div className="mt-16 pt-8 border-t border-[#E5E7EB]">
					<p className="text-text-description text-12 md:text-14 mb-4">
						찾으시는 정보가 있으신가요?
					</p>
					<div className="flex flex-wrap gap-3 justify-center">
						<Link href="/news/notice" className="text-[#039CB9] text-14 hover:underline">
							공지사항
						</Link>
						<span className="text-[#E5E7EB]">|</span>
						<Link href="/education" className="text-[#039CB9] text-14 hover:underline">
							교육안내
						</Link>
						<span className="text-[#E5E7EB]">|</span>
						<Link href="/equipment" className="text-[#039CB9] text-14 hover:underline">
							장비소개
						</Link>
						<span className="text-[#E5E7EB]">|</span>
						<Link href="/introduce" className="text-[#039CB9] text-14 hover:underline">
							사업단 소개
						</Link>
					</div>
				</div>
			</div>
		</Container>
	);
}
