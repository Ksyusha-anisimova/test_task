/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ['class', '[data-theme="dark"]'],
    content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
    safelist: [
        'dark:bg-slate-950','dark:text-slate-100','dark:bg-slate-900',
        'dark:border-slate-800','dark:hover:bg-slate-800','dark:text-slate-300',
        'dark:hover:text-white','dark:border-slate-700'
    ],
    theme: { extend: {} },
    plugins: []
};
