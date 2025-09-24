import type { Config } from 'tailwindcss';

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    400: 'rgba(142, 206, 216, 0.20)',
                    500: '#1A7AA4', // NOTE: 메인 색상
                },

                text: {
                    DEFAULT: '#333333',
                    description: '#9F9F9F',
                    point: '#039CB9',
                },
            },

            fontWeight: {
                thin: '100',
                extralight: '200',
                light: '300',
                regular: '400',
                DEFAULT: '500',
                semibold: '600',
                bold: '700',
                extrabold: '800',
                black: '900',
            },

            borderRadius: {
                'defualt': '10px',
            },
            screens: {},
            fontFamily: {
                sans:[
                    "Pretendard",
                ]
            },
            animation: {},
        },

    
    },
    
    plugins: [],
};


export default config;