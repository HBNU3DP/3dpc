'use client';

import { useState, useRef, useEffect } from 'react';

interface DropdownOption {
    value: string;
    label: string;
}

interface DropdownProps {
    options: DropdownOption[];
    value?: string | null; // null 허용
    defaultValue?: string;
    placeholder?: string; // 플레이스홀더
    onChange?: (value: string) => void;
    className?: string;
}


export function Dropdown({options, value, defaultValue, placeholder, onChange, className=''} : DropdownProps) {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [internalValue, setInternalValue] = useState<string>(defaultValue || options[0]?.value || '');
    const currentValue = value !== undefined && value !== null ? value : internalValue;
    const selectedOption = options.find(opt => opt.value === currentValue);
    const dropdownRef = useRef<HTMLDivElement>(null);



    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
            
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
                document.removeEventListener('mousedown', handleClickOutside);
            };
    }, [isOpen]);
    

    const hasSyncedInitialValue = useRef(false);

    useEffect(() => {
        if (hasSyncedInitialValue.current) {
            return;
        }

        if (value !== undefined && value !== null) {
            hasSyncedInitialValue.current = true;
            return;
        }

        if (internalValue) {
            onChange?.(internalValue);
            hasSyncedInitialValue.current = true;
        }
    }, [value, internalValue, onChange]);

    // MARK: 항목 선택
    function handleSelectOption(optionValue: string) {
        if (value === undefined) {
            setInternalValue(optionValue);
        }
        onChange?.(optionValue);
        setIsOpen(false);
    }

    // === JSX ===
    return (
        <>
            <div className='relative' ref={dropdownRef}>
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full flex items-center justify-between input-filed rounded-[9px] focus:outline-none focus:ring-1 focus:ring-[#039CB9] transition-colors"
                >
                    <p className={!selectedOption ? 'text-[#979797]' : ''}>
                        {selectedOption?.label || placeholder || '선택하세요'}
                    </p>
                    <div className='aspect-[11/6] w-[11px]'>
                        <svg xmlns="http://www.w3.org/2000/svg" className='object-cover' viewBox="0 0 11 6" fill="none">
                            <path d="M4.71875 5.59375L0.1875 1.0625C0.125 1 0.078125 0.932292 0.046875 0.859375C0.015625 0.786458 0 0.708333 0 0.625C0 0.458333 0.0572917 0.3125 0.171875 0.1875C0.286458 0.0625 0.4375 0 0.625 0H10.125C10.3125 0 10.4635 0.0625 10.5781 0.1875C10.6927 0.3125 10.75 0.458333 10.75 0.625C10.75 0.666667 10.6875 0.8125 10.5625 1.0625L6.03125 5.59375C5.92708 5.69792 5.82292 5.77083 5.71875 5.8125C5.61458 5.85417 5.5 5.875 5.375 5.875C5.25 5.875 5.13542 5.85417 5.03125 5.8125C4.92708 5.77083 4.82292 5.69792 4.71875 5.59375Z" fill="#1C1B1F"/>
                        </svg>
                    </div>
                </button>
                {isOpen && (
                    <>
                        {/* MARK: 전체 컨테이너*/}
                        <div className='absolute top-full w-full shadow-lg z-10 py-4 px-2 bg-white flex flex-col border border-[#DDDDDD] rounded-[12px] max-h-[200px] overflow-y-auto'>
                            {options.map((option) => (
                                <button
                                    key={option.value}
                                    type='button'
                                    onClick={() => handleSelectOption(option.value)}
                                    className='w-full flex justify-start py-2 px-3 hover:bg-primary-400 transition-colors rounded-[10px]'
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
