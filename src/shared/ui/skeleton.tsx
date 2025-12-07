export function CardSkeleton() {
	return (
		<div className="w-full aspect-[312/159] rounded-[10px] px-[15px] py-[13px] bg-white border border-[#DDDDDD] animate-pulse">
			<div className="flex justify-between items-center mb-3">
				<div className="h-5 w-20 bg-gray-200 rounded"></div>
				<div className="h-4 w-24 bg-gray-200 rounded"></div>
			</div>
			<div className="h-6 w-3/4 bg-gray-200 rounded mb-2"></div>
			<div className="h-4 w-full bg-gray-200 rounded mb-1"></div>
			<div className="h-4 w-2/3 bg-gray-200 rounded"></div>
		</div>
	);
}

export function ActivityCardSkeleton() {
	return (
		<div className="overflow-hidden card w-full h-auto animate-pulse">
			<div className="relative aspect-[349/169] mb-4 bg-gray-200 rounded"></div>
			<div className="h-6 w-3/4 bg-gray-200 rounded mb-4"></div>
			<div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
			<div className="h-4 w-5/6 bg-gray-200 rounded mb-2"></div>
			<div className="h-4 w-1/2 bg-gray-200 rounded"></div>
		</div>
	);
}

export function EquipmentCardSkeleton() {
	return (
		<div className="card overflow-hidden animate-pulse">
			<div className="relative aspect-[325/300] mb-4 bg-gray-200 rounded"></div>
			<div className="h-6 w-3/4 bg-gray-200 rounded mb-2"></div>
			<div className="h-4 w-1/2 bg-gray-200 rounded mb-1"></div>
			<div className="h-4 w-2/3 bg-gray-200 rounded mb-2"></div>
			<div className="h-5 w-20 bg-gray-200 rounded"></div>
		</div>
	);
}

export function GridSkeleton({
	count = 6,
	type = 'card'
}: {
	count?: number;
	type?: 'card' | 'activity' | 'equipment';
}) {
	const SkeletonComponent =
		type === 'activity' ? ActivityCardSkeleton :
		type === 'equipment' ? EquipmentCardSkeleton :
		CardSkeleton;

	return (
		<div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
			{Array.from({ length: count }).map((_, index) => (
				<SkeletonComponent key={index} />
			))}
		</div>
	);
}

// MARK: - 상세 페이지 스켈레톤
export function DetailSkeleton() {
	return (
		<div className="animate-pulse">
			{/* 헤더 영역 */}
			<div className="mb-8">
				<div className="h-8 w-3/4 bg-gray-200 rounded mb-4"></div>
				<div className="flex gap-4">
					<div className="h-4 w-24 bg-gray-200 rounded"></div>
					<div className="h-4 w-32 bg-gray-200 rounded"></div>
				</div>
			</div>
			{/* 이미지 영역 */}
			<div className="aspect-[16/9] bg-gray-200 rounded-lg mb-8"></div>
			{/* 본문 영역 */}
			<div className="space-y-3">
				<div className="h-4 w-full bg-gray-200 rounded"></div>
				<div className="h-4 w-full bg-gray-200 rounded"></div>
				<div className="h-4 w-5/6 bg-gray-200 rounded"></div>
				<div className="h-4 w-4/6 bg-gray-200 rounded"></div>
			</div>
		</div>
	);
}

// MARK: - 전체 페이지 로딩 오버레이 + 스피너
export function LoadingOverlay({ message = '처리 중...' }: { message?: string }) {
	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
			<div className="flex flex-col items-center gap-4 bg-white rounded-2xl px-10 py-8 shadow-2xl">
				{/* 스피너 */}
				<div className="relative w-12 h-12">
					<div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
					<div className="absolute inset-0 rounded-full border-4 border-t-primary-500 animate-spin"></div>
				</div>
				{/* 메시지 */}
				<p className="text-gray-700 font-medium text-16">{message}</p>
			</div>
		</div>
	);
}

// MARK: - 인라인 스피너 (버튼 등에서 사용)
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
	const sizeClasses = {
		sm: 'w-4 h-4 border-2',
		md: 'w-6 h-6 border-2',
		lg: 'w-8 h-8 border-3',
	};

	return (
		<div className={`relative ${sizeClasses[size]}`}>
			<div className={`absolute inset-0 rounded-full border-gray-200 ${sizeClasses[size].split(' ').slice(2).join(' ')}`}></div>
			<div className={`absolute inset-0 rounded-full border-t-primary-500 animate-spin ${sizeClasses[size]}`}></div>
		</div>
	);
}

