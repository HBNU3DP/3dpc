export function CardSkeleton() {
	return (
		<div className="w-full aspect-[312/159] rounded-[12.5px] px-[18.75px] py-[16.25px] bg-white border border-[#DDDDDD] animate-pulse">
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

