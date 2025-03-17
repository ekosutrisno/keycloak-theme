/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./potluck.warzone/**/*.{html,js,ftl,css}"],
    theme: {
        extend: {
            colors: {
                spindle: {
                    50: '#faf5ff',
                    100: '#f3e8ff',
                    200: '#e9d5ff',
                    300: '#d8b4fe',
                    400: '#c084fc',
                    500: '#a855f7',
                    600: '#9333ea',
                    700: '#7e22ce',
                    800: '#6b21a8',
                    900: '#581c87',
                    950: '#3b0764',
                },
                brand: {
                    '50': '#eff7ff',
                    '100': '#daecff',
                    '200': '#abd6ff',
                    '300': '#91ccff',
                    '400': '#5eb0fc',
                    '500': '#388ef9',
                    '600': '#2270ee',
                    '700': '#1a5adb',
                    '800': '#1c49b1',
                    '900': '#1c418c',
                    '950': '#162855',
                }
            }
        },
    },
    plugins: [require('@tailwindcss/forms')],
}