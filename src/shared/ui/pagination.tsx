"use client";

import React from 'react';

type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

export function Pagination({
  page,
  totalPages,
  onChange,
}: PaginationProps) {
  const prev = () => onChange(clamp(page - 1, 1, totalPages));
  const next = () => onChange(clamp(page + 1, 1, totalPages));

  return (
    <div className='flex gap-2 justify-center items-center'>
      <button
        type="button"
        onClick={prev}
        disabled={page === 1}
        className='py-2 px-3 rounded text-regular disabled:opacity-50'
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="15" viewBox="0 0 8 15" fill="none">
          <path d="M0.293945 6.50923C-0.0966797 6.89985 -0.0966797 7.53423 0.293945 7.92485L6.29395 13.9249C6.68457 14.3155 7.31895 14.3155 7.70957 13.9249C8.10019 13.5342 8.10019 12.8999 7.70957 12.5092L2.41582 7.21548L7.70645 1.92173C8.09707 1.5311 8.09707 0.896729 7.70645 0.506104C7.31582 0.115479 6.68145 0.115479 6.29082 0.506104L0.29082 6.5061L0.293945 6.50923Z" fill="#9F9F9F"/>
        </svg>
      </button>

      {Array.from({ length: totalPages }).map((_, i) => {
        const p = i + 1;
        const active = p === page;
        return (
          <button
            key={p}
            type="button"
            className={`py-2 px-3 rounded text-regular ${active ? 'bg-text-point text-white' : ''}`}
            onClick={() => onChange(p)}
            aria-current={active ? 'page' : undefined}
          >
            {p}
          </button>
        );
      })}

      <button
        type="button"
        onClick={next}
        disabled={page === totalPages}
        aria-label="Next page"
        className='py-2 px-3 rounded text-regular disabled:opacity-50'
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="9" height="15" viewBox="0 0 9 15" fill="none">
          <path d="M8.15977 6.50923C8.55039 6.89985 8.55039 7.53423 8.15977 7.92485L2.15977 13.9249C1.76914 14.3155 1.13477 14.3155 0.744141 13.9249C0.353516 13.5342 0.353516 12.8999 0.744141 12.5092L6.03789 7.21548L0.747266 1.92173C0.356641 1.5311 0.356641 0.896729 0.747266 0.506104C1.13789 0.115479 1.77227 0.115479 2.16289 0.506104L8.16289 6.5061L8.15977 6.50923Z" fill="#6B7280"/>
        </svg>
      </button>
    </div>
  );
}

