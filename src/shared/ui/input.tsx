import { forwardRef, InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    error?: string;
}

export const InputField = forwardRef<HTMLInputElement, InputProps>(
   ({ error, className='', ...props}, ref) => {
        return (
        <>
            <div className='w-full'>
                <input
                    ref={ref}
                    className={`input-filed ${className}`}
                    {...props}
                />
            </div>
        </>);

   }
);


InputField.displayName = 'InputField';