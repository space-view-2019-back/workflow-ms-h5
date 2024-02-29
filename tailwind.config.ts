import type {Config} from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./src/**/*.{html,vue,js,ts,jsx,tsx}'],
  theme: {
    backgroundColor: (theme: any) => ({
      ...theme('colors'),
      "sidebar-logo": '#2b2f3a'
    }),
    extend: {
      width: {
        '1/10': '10%',
        '2/10': '20%',
        '3/10': '30%',
        '4/10': '40%',
        '5/10': '50%',
        '6/10': '60%',
        '7/10': '70%',
        '8/10': '80%',
        '9/10': '90%',
      },
    },
  },
  plugins: [require('@tailwindcss/container-queries')],
} satisfies Config
