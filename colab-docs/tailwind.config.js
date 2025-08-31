/** @type {import('tailwindcss').Config} */
export default {
  content: [ // 配置 Tailwind CSS 需要扫描的文件
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [require("tailwind-scrollbar-hide")],
}

