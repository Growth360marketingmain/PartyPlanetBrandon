import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        header: {
          DEFAULT: "hsl(var(--header-bg))",
          border: "hsl(var(--header-border))",
          muted: "hsl(var(--header-muted))",
        },
        sage: {
          DEFAULT: "hsl(var(--sage))",
          foreground: "hsl(var(--sage-foreground))",
          soft: "hsl(var(--sage-soft))",
        },
        "cream-banner": {
          DEFAULT: "hsl(var(--cream-banner))",
          foreground: "hsl(var(--cream-banner-foreground))",
        },
        logo: {
          red: "hsl(var(--logo-red))",
          orange: "hsl(var(--logo-orange))",
          yellow: "hsl(var(--logo-yellow))",
          green: "hsl(var(--logo-green))",
          blue: "hsl(var(--logo-blue))",
          purple: "hsl(var(--logo-purple))",
        },
        "badge-red": "hsl(var(--badge-red))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          "0%": { transform: "scale(0.96)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "ken-burns": {
          "0%": { transform: "scale(1) translate(0, 0)" },
          "100%": { transform: "scale(1.08) translate(-1%, -1%)" },
        },
        "shimmer": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "marquee": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "graduation-pan": {
          "0%": { transform: "translate3d(0%, 0%, 0) scale(1.02)" },
          "30%": { transform: "translate3d(-1.1%, -0.4%, 0) scale(1.05)" },
          "65%": { transform: "translate3d(0.8%, -1.2%, 0) scale(1.07)" },
          "100%": { transform: "translate3d(0%, 0%, 0) scale(1.03)" },
        },
        "graduation-float": {
          "0%": { transform: "translate3d(0%, 0%, 0) scale(1.03)" },
          "25%": { transform: "translate3d(0.7%, -0.3%, 0) scale(1.045)" },
          "50%": { transform: "translate3d(-0.6%, 0.8%, 0) scale(1.04)" },
          "75%": { transform: "translate3d(0.5%, -0.5%, 0) scale(1.05)" },
          "100%": { transform: "translate3d(0%, 0%, 0) scale(1.03)" },
        },
        "scooter-ride": {
          "0%": { transform: "translateY(0) rotate(-0.8deg)" },
          "15%": { transform: "translateY(-6px) rotate(0.4deg)" },
          "30%": { transform: "translateY(-1px) rotate(-0.3deg)" },
          "50%": { transform: "translateY(-8px) rotate(1deg)" },
          "70%": { transform: "translateY(-2px) rotate(-0.2deg)" },
          "85%": { transform: "translateY(-5px) rotate(0.6deg)" },
          "100%": { transform: "translateY(0) rotate(-0.8deg)" },
        },
        "balloon-sway": {
          "0%": { transform: "translateX(-2px) rotate(-3deg)" },
          "33%": { transform: "translateX(4px) rotate(4deg)" },
          "66%": { transform: "translateX(-3px) rotate(-2deg)" },
          "100%": { transform: "translateX(-2px) rotate(-3deg)" },
        },
        "road-scroll": {
          "0%": { backgroundPositionX: "0px" },
          "100%": { backgroundPositionX: "-80px" },
        },
        "speed-line": {
          "0%": { transform: "translateX(120%)", opacity: "0" },
          "20%": { opacity: "0.9" },
          "100%": { transform: "translateX(-220%)", opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.6s ease-out both",
        "scale-in": "scale-in 0.5s ease-out both",
        "ken-burns": "ken-burns 6s ease-out both",
        "shimmer": "shimmer 2.5s ease-in-out infinite",
        "marquee": "marquee 30s linear infinite",
        "graduation-pan": "graduation-pan 15s ease-in-out infinite",
        "graduation-float": "graduation-float 9s ease-in-out infinite",
        "scooter-ride": "scooter-ride 0.9s ease-in-out infinite",
        "balloon-sway": "balloon-sway 2.2s ease-in-out infinite",
        "road-scroll": "road-scroll 0.4s linear infinite",
        "speed-line": "speed-line 0.7s ease-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
