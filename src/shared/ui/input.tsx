import { forwardRef } from 'react';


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