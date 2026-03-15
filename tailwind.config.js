// tailwind.config.js
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Background
        'bg-black': '#000000',
        'bg-dark': '#121212',
        'bg-elevated': '#181818',
        'bg-hover': '#282828',
        'bg-active': '#2A2A2A',
        
        // Text
        'text-primary': '#FFFFFF',
        'text-secondary': '#B3B3B3',
        'text-muted': '#727272',
        
        // Brand
        'brand-gold': '#FFD700',
        'brand-orange': '#FF6B00',
        'brand-pink': '#E91E8C',
        
        // Semantic
        'success': '#1DB954',
        'error': '#E22134',
        'warning': '#FFA500',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #FFD700 0%, #FF6B00 50%, #E91E8C 100%)',
      },
    },
  },
  plugins: [],
}
