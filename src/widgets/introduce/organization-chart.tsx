import { cn } from "@/shared/lib/utils";

interface OrgNodeProps {
    title: string;
    description?: string;
    isRoot?: boolean;
    className?: string;
}

function OrgCard({ title, description, isRoot, className }: OrgNodeProps) {
    return (
        <div className={cn(
            "relative z-10 flex flex-col items-center justify-center p-2 bg-white rounded-[6px] border border-[#039CB9]",
            isRoot 
                ? "w-[130px] h-[50px] md:w-[130px] md:h-[50px] bg-[#02545E]" 
                : "min-w-[100px] w-auto aspect-[2/1]",
            className
        )}>
            <h3 className={cn(
                "font-bold text-center",
                isRoot ? "text-[18px] md:text-[20px] text-white font-[600]" : "text-[15px] md:text-[17px] text-[#141414] font-[400] whitespace-nowrap"
            )}>
                {title}
            </h3>
            {description && (
                <p className="text-[12px] md:text-[13px] text-[#888888] mt-1">{description}</p>
            )}
        </div>
    );
}

export function OrganizationChart() {
    const teams = [
        { name: "PBF팀"},
        { name: "DED팀"},
        { name: "SW팀" },
        { name: "플라스틱팀"},
    ];

    return (
        <div className="w-full max-w-[1000px] mx-auto p-4 md:p-10">
            {/* MARK: - 데스크탑 뷰 */}
            <div className="hidden md:flex flex-col items-center">
                
                {/* MARK: 연구소장 */}
                <div className="relative">
                    <OrgCard title="연구소장" isRoot />
                    {/* 수직 선 */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-[2px] h-[40px] bg-[#039CB9]" />
                </div>

                {/* MARK: 팀 리스트 */}
                <div className="flex w-full max-w-[800px] pt-[40px]">
                    {teams.map((team, index) => {
                        const isFirst = index === 0;
                        const isLast = index === teams.length - 1;

                        return (
                            <div key={team.name} className="flex-1 flex flex-col items-center relative">
                                <div className="absolute top-0 w-full h-[30px]">
                                    {!isFirst && (
                                        <div className="absolute top-0 left-0 w-[50%] h-[2px] bg-[#039CB9]" />
                                    )}
                                    {!isLast && (
                                        <div className="absolute top-0 right-0 w-[50%] h-[2px] bg-[#039CB9]" />
                                    )}

                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-full bg-[#039CB9]" />
                                </div>

                                <div className="mt-[30px] px-2">
                                    <OrgCard title={team.name} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* MARK: - 모바일 뷰 */}
            <div className="flex md:hidden flex-col items-center gap-6">
                <OrgCard title="센터장" isRoot />
                
                {/* 화살표 아이콘 */}
                <div className="text-[#DDDDDD]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 5v14M19 12l-7 7-7-7"/>
                    </svg>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full">
                    {teams.map((team) => (
                        <OrgCard 
                            key={team.name} 
                            title={team.name} 
                            className="w-full h-[80px]"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
