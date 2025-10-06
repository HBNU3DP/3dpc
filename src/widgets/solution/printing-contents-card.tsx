'use client';

import Image from 'next/image';
import printing_contents from '../../../data/printing_contents.json';

type PrintingItem = {
    image_url: string;
    title: string;
    description: string | string[];
}
const PRINTING_ITEMS = printing_contents.slice(0,3);

export function PrintingCards() {
    return (
        <>
            <div className="flex w-full justify-between">
                {PRINTING_ITEMS.map((item: PrintingItem, _) => (
                    <div className='card w-[330px] h-[279px] flex flex-col gap-3'>
                        <div className='aspect-[329/150] relative'>
                            <Image 
                                src={item.image_url}
                                alt={"image-alt.png"}
                                fill
                                className='object-cover rounded-md'
                            />
                        </div>

                        <h3 className='text-text-default'>{item.title}</h3>
                        <ul className='text-light text-[12px] text-text-description list-disc list-inside' >
                            {Array.isArray(item.description) && item.description.map((des,_) => (
                                <li>{des}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </>
    );
}