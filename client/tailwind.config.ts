import { Poppins } from 'next/font/google'
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: ["class"],
  theme: {

    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        // Older components use these names; map them to the site font.
        Poppins: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        Josefin: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: { DEFAULT: "#14181F", soft: "#3B4250", muted: "#6B7280" },
        paper: { DEFAULT: "#FBFAF7", deep: "#F3F0E8" },
        brand: {
          50: "#ECF7F2", 100: "#D2EDE1", 200: "#A6DAC4", 300: "#6FC1A0",
          400: "#3BA27C", 500: "#178562", 600: "#0B6E4F", 700: "#0A5A42",
          800: "#0B4736", 900: "#0A3A2D",
        },
        saffron: { DEFAULT: "#F2B33D", soft: "#FCEBC4" },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      screens: {
        "1000px": "1000px",
        "1100px": "1100px",
        "1200px": "1200px",
        "1300px": "1300px",
        "1500px": "1500px",
        "800px": "800px",
        "400px": "400px",

      }
    },
  },
  plugins: [],
}
export default config
