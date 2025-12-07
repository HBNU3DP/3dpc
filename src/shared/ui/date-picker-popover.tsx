'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { format, getDaysInMonth, getDay, startOfMonth } from 'date-fns';
import { ko } from 'date-fns/locale';

interface DatePickerPopoverProps {
	selected?: Date;
	onSelect: (date: Date | undefined) => void;
	placeholder?: string;
	className?: string;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

// 연도 옵션 생성 (현재 연도 ± 20년)
const currentYear = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 41 }, (_, i) => {
	const year = currentYear - 20 + i;
	return { value: String(year), label: `${year}년` };
}).reverse();

// 월 옵션 생성
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
	value: String(i),
	label: `${i + 1}월`,
}));

export function DatePickerPopover({
	selected,
	onSelect,
	placeholder = '연도 - 월 - 일',
	className = '',
}: DatePickerPopoverProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [viewYear, setViewYear] = useState(selected?.getFullYear() ?? currentYear);
	const [viewMonth, setViewMonth] = useState(selected?.getMonth() ?? new Date().getMonth());
	const [yearDropdownOpen, setYearDropdownOpen] = useState(false);
	const [monthDropdownOpen, setMonthDropdownOpen] = useState(false);

	const containerRef = useRef<HTMLDivElement>(null);
	const yearDropdownRef = useRef<HTMLDivElement>(null);
	const monthDropdownRef = useRef<HTMLDivElement>(null);

	// 외부 클릭 시 닫기
	useEffect(() => {
		function handleClickOutside(e: MouseEvent) {
			if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
				setIsOpen(false);
				setYearDropdownOpen(false);
				setMonthDropdownOpen(false);
			}
		}
		if (isOpen) {
			document.addEventListener('mousedown', handleClickOutside);
		}
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, [isOpen]);

	// 선택된 날짜가 변경되면 뷰 업데이트
	useEffect(() => {
		if (selected) {
			setViewYear(selected.getFullYear());
			setViewMonth(selected.getMonth());
		}
	}, [selected]);

	// 캘린더 날짜 계산
	const calendarDays = useMemo(() => {
		const daysInMonth = getDaysInMonth(new Date(viewYear, viewMonth));
		const firstDayOfMonth = getDay(startOfMonth(new Date(viewYear, viewMonth)));
		const days: (number | null)[] = [];

		// 이전 달 빈 칸
		for (let i = 0; i < firstDayOfMonth; i++) {
			days.push(null);
		}
		// 현재 달 날짜
		for (let d = 1; d <= daysInMonth; d++) {
			days.push(d);
		}
		return days;
	}, [viewYear, viewMonth]);

	// 날짜 선택 핸들러
	const handleSelectDay = (day: number) => {
		const newDate = new Date(viewYear, viewMonth, day);
		onSelect(newDate);
		setIsOpen(false);
	};

	// 오늘 날짜 확인
	const today = new Date();
	const isToday = (day: number) =>
		day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

	// 선택된 날짜 확인
	const isSelected = (day: number) =>
		selected &&
		day === selected.getDate() &&
		viewMonth === selected.getMonth() &&
		viewYear === selected.getFullYear();

	return (
		<div className={`relative ${className}`} ref={containerRef}>
			{/* 트리거 버튼 */}
			<button
				type="button"
				onClick={() => setIsOpen(!isOpen)}
				className="relative input-filed flex justify-between items-center w-full"
			>
				<span className={!selected ? 'text-[#979797]' : ''}>
					{selected ? format(selected, 'yyyy-MM-dd', { locale: ko }) : placeholder}
				</span>
				<div className="relative aspect-[13.5/15] w-[13.5px]">
					<svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" viewBox="0 0 14 15" fill="none">
						<path
							d="M4.375 7.5C4.375 7.84518 4.09518 8.125 3.75 8.125C3.40482 8.125 3.125 7.84518 3.125 7.5C3.125 7.15482 3.40482 6.875 3.75 6.875C4.09518 6.875 4.375 7.15482 4.375 7.5ZM4.375 10C4.375 10.3452 4.09518 10.625 3.75 10.625C3.40482 10.625 3.125 10.3452 3.125 10C3.125 9.65482 3.40482 9.375 3.75 9.375C4.09518 9.375 4.375 9.65482 4.375 10ZM7.625 7.5C7.625 7.84518 7.34518 8.125 7 8.125C6.65482 8.125 6.375 7.84518 6.375 7.5C6.375 7.15482 6.65482 6.875 7 6.875C7.34518 6.875 7.625 7.15482 7.625 7.5ZM7.625 10C7.625 10.3452 7.34518 10.625 7 10.625C6.65482 10.625 6.375 10.3452 6.375 10C6.375 9.65482 6.65482 9.375 7 9.375C7.34518 9.375 7.625 9.65482 7.625 10ZM10.875 7.5C10.875 7.84518 10.5952 8.125 10.25 8.125C9.90482 8.125 9.625 7.84518 9.625 7.5C9.625 7.15482 9.90482 6.875 10.25 6.875C10.5952 6.875 10.875 7.15482 10.875 7.5ZM10.875 10C10.875 10.3452 10.5952 10.625 10.25 10.625C9.90482 10.625 9.625 10.3452 9.625 10C9.625 9.65482 9.90482 9.375 10.25 9.375C10.5952 9.375 10.875 9.65482 10.875 10ZM3.5 0.25C3.5 0.112 3.388 0 3.25 0C3.112 0 3 0.112 3 0.25V1H2.5C1.11929 1 0 2.11929 0 3.5V12.5C0 13.8807 1.11929 15 2.5 15H11.5C12.8807 15 14 13.8807 14 12.5V3.5C14 2.11929 12.8807 1 11.5 1H11V0.25C11 0.112 10.888 0 10.75 0C10.612 0 10.5 0.112 10.5 0.25V1H3.5V0.25ZM0.5 5H13.5V12.5C13.5 13.6046 12.6046 14.5 11.5 14.5H2.5C1.39543 14.5 0.5 13.6046 0.5 12.5V5ZM2.5 1.5H11.5C12.3284 1.5 13 2.17157 13 3V4.5H1V3C1 2.17157 1.67157 1.5 2.5 1.5Z"
							fill="#1C1B1F"
						/>
					</svg>
				</div>
			</button>

			{/* 캘린더 팝오버 */}
			{isOpen && (
				<div className="absolute top-full left-0 mt-2 z-50 bg-white border border-border rounded-[15px] shadow-lg p-4 w-[320px]">
					{/* 연도/월 드롭다운 헤더 */}
					<div className="flex gap-2 mb-4">
						{/* 연도 드롭다운 */}
						<div className="relative flex-1" ref={yearDropdownRef}>
							<button
								type="button"
								onClick={() => {
									setYearDropdownOpen(!yearDropdownOpen);
									setMonthDropdownOpen(false);
								}}
								className="w-full flex items-center justify-between px-3 py-2 border border-border rounded-[9px] bg-white hover:border-primary-500 transition-colors text-14"
							>
								<span>{viewYear}년</span>
								<svg
									className={`w-3 h-3 transition-transform ${yearDropdownOpen ? 'rotate-180' : ''}`}
									viewBox="0 0 11 6"
									fill="none"
								>
									<path
										d="M4.71875 5.59375L0.1875 1.0625C0.125 1 0.078125 0.932292 0.046875 0.859375C0.015625 0.786458 0 0.708333 0 0.625C0 0.458333 0.0572917 0.3125 0.171875 0.1875C0.286458 0.0625 0.4375 0 0.625 0H10.125C10.3125 0 10.4635 0.0625 10.5781 0.1875C10.6927 0.3125 10.75 0.458333 10.75 0.625C10.75 0.666667 10.6875 0.8125 10.5625 1.0625L6.03125 5.59375C5.92708 5.69792 5.82292 5.77083 5.71875 5.8125C5.61458 5.85417 5.5 5.875 5.375 5.875C5.25 5.875 5.13542 5.85417 5.03125 5.8125C4.92708 5.77083 4.82292 5.69792 4.71875 5.59375Z"
										fill="#1C1B1F"
									/>
								</svg>
							</button>
							{yearDropdownOpen && (
								<div className="absolute top-full left-0 w-full mt-1 max-h-[200px] overflow-y-auto bg-white border border-border rounded-[12px] shadow-lg z-10 py-2 px-1">
									{YEAR_OPTIONS.map((opt) => (
										<button
											key={opt.value}
											type="button"
											onClick={() => {
												setViewYear(Number(opt.value));
												setYearDropdownOpen(false);
											}}
											className={`w-full text-left px-3 py-2 rounded-[8px] hover:bg-primary-400 transition-colors text-14 ${
												String(viewYear) === opt.value ? 'bg-primary-400 font-medium' : ''
											}`}
										>
											{opt.label}
										</button>
									))}
								</div>
							)}
						</div>

						{/* 월 드롭다운 */}
						<div className="relative flex-1" ref={monthDropdownRef}>
							<button
								type="button"
								onClick={() => {
									setMonthDropdownOpen(!monthDropdownOpen);
									setYearDropdownOpen(false);
								}}
								className="w-full flex items-center justify-between px-3 py-2 border border-border rounded-[9px] bg-white hover:border-primary-500 transition-colors text-14"
							>
								<span>{viewMonth + 1}월</span>
								<svg
									className={`w-3 h-3 transition-transform ${monthDropdownOpen ? 'rotate-180' : ''}`}
									viewBox="0 0 11 6"
									fill="none"
								>
									<path
										d="M4.71875 5.59375L0.1875 1.0625C0.125 1 0.078125 0.932292 0.046875 0.859375C0.015625 0.786458 0 0.708333 0 0.625C0 0.458333 0.0572917 0.3125 0.171875 0.1875C0.286458 0.0625 0.4375 0 0.625 0H10.125C10.3125 0 10.4635 0.0625 10.5781 0.1875C10.6927 0.3125 10.75 0.458333 10.75 0.625C10.75 0.666667 10.6875 0.8125 10.5625 1.0625L6.03125 5.59375C5.92708 5.69792 5.82292 5.77083 5.71875 5.8125C5.61458 5.85417 5.5 5.875 5.375 5.875C5.25 5.875 5.13542 5.85417 5.03125 5.8125C4.92708 5.77083 4.82292 5.69792 4.71875 5.59375Z"
										fill="#1C1B1F"
									/>
								</svg>
							</button>
							{monthDropdownOpen && (
								<div className="absolute top-full left-0 w-full mt-1 max-h-[200px] overflow-y-auto bg-white border border-border rounded-[12px] shadow-lg z-10 py-2 px-1">
									{MONTH_OPTIONS.map((opt) => (
										<button
											key={opt.value}
											type="button"
											onClick={() => {
												setViewMonth(Number(opt.value));
												setMonthDropdownOpen(false);
											}}
											className={`w-full text-left px-3 py-2 rounded-[8px] hover:bg-primary-400 transition-colors text-14 ${
												String(viewMonth) === opt.value ? 'bg-primary-400 font-medium' : ''
											}`}
										>
											{opt.label}
										</button>
									))}
								</div>
							)}
						</div>
					</div>

					{/* 요일 헤더 */}
					<div className="grid grid-cols-7 gap-1 mb-2">
						{WEEKDAYS.map((day, i) => (
							<div
								key={day}
								className={`text-center text-12 font-medium py-1 ${
									i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : 'text-text-description'
								}`}
							>
								{day}
							</div>
						))}
					</div>

					{/* 날짜 그리드 */}
					<div className="grid grid-cols-7 gap-1">
						{calendarDays.map((day, index) => (
							<div key={index} className="aspect-square">
								{day !== null && (
									<button
										type="button"
										onClick={() => handleSelectDay(day)}
										className={`w-full h-full flex items-center justify-center rounded-full text-14 transition-colors
											${isSelected(day) ? 'bg-primary-500 text-white font-medium' : ''}
											${isToday(day) && !isSelected(day) ? 'border border-primary-500 text-primary-500' : ''}
											${!isSelected(day) && !isToday(day) ? 'hover:bg-primary-400' : ''}
											${index % 7 === 0 && !isSelected(day) ? 'text-red-500' : ''}
											${index % 7 === 6 && !isSelected(day) ? 'text-blue-500' : ''}
										`}
									>
										{day}
									</button>
								)}
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
}

