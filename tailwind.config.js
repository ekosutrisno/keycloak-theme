/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./eraid.v1/**/*.{html,js,ftl,css}"],
    theme: {
        extend: {
            colors: {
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