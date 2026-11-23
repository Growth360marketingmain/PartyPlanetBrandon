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
      transitionDuration: {
        1200: "1200ms",
        1600: "1600ms",
      },
      transitionTimingFunction: {
        pop: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        footer: {
          DEFAULT: "hsl(var(--footer-bg))",
          newsletter: "hsl(var(--footer-newsletter))",
          "newsletter-foreground": "hsl(var(--footer-newsletter-foreground))",
          accent: "hsl(var(--footer-accent))",
          heading: "hsl(var(--footer-heading))",
          body: "hsl(var(--footer-body))",
          rule: "hsl(var(--footer-rule))",
          action: "hsl(var(--footer-action))",
          "action-hover": "hsl(var(--footer-action-hover))",
          "action-foreground": "hsl(var(--footer-action-foreground))",
        },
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
        "party-green": {
          DEFAULT: "hsl(var(--party-green))",
          deep: "hsl(var(--party-green-deep))",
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
        xm: {
          red: "hsl(var(--xm-red))",
          "red-deep": "hsl(var(--xm-red-deep))",
          green: "hsl(var(--xm-green))",
          snow: "hsl(var(--xm-snow))",
          cream: "hsl(var(--xm-cream))",
          gold: "hsl(var(--xm-gold))",
        },
        hw: {
          bg: "hsl(var(--hw-bg))",
          surface: "hsl(var(--hw-surface))",
          orange: "hsl(var(--hw-orange))",
          purple: "hsl(var(--hw-purple))",
          toxic: "hsl(var(--hw-toxic))",
          ghost: "hsl(var(--hw-ghost))",
          bat: "hsl(var(--hw-bat))",
          leaf: "hsl(var(--hw-leaf))",
          web: "hsl(var(--hw-web))",
          fog: "hsl(var(--hw-fog))",
          candle: "hsl(var(--hw-candle))",
          "orange-deep": "hsl(var(--hw-orange-deep))",
          "purple-deep": "hsl(var(--hw-purple-deep))",
        },
        "bg-warm": "hsl(var(--bg-warm))",
        "border-subtle": "hsl(var(--border-subtle))",
        gold: {
          DEFAULT: "hsl(var(--gold))",
          soft: "hsl(var(--gold-soft))",
        },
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
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        productTitle: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        rounded: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px hsl(220 15% 20% / 0.03), 0 6px 16px -8px hsl(220 15% 20% / 0.08)",
        card: "0 1px 2px hsl(220 15% 20% / 0.04), 0 12px 28px -16px hsl(220 15% 20% / 0.10)",
        "card-hover": "0 4px 8px hsl(220 15% 20% / 0.05), 0 28px 50px -22px hsl(220 15% 20% / 0.22)",
        pop: "0 2px 6px hsl(220 15% 20% / 0.05), 0 24px 56px -20px hsl(220 15% 20% / 0.18)",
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
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0%)" },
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
        "balloon-float": {
          "0%, 100%": { transform: "translateY(0) rotate(-2deg)" },
          "50%": { transform: "translateY(-14px) rotate(2deg)" },
        },
        "confetti-fall": {
          "0%": { transform: "translateY(-20px) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "1" },
          "100%": { transform: "translateY(120px) rotate(360deg)", opacity: "0" },
        },
        "wordmark-shine": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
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
        "marquee-slow": "marquee 60s linear infinite",
        "marquee-reverse": "marquee-reverse 70s linear infinite",
        "graduation-pan": "graduation-pan 15s ease-in-out infinite",
        "graduation-float": "graduation-float 9s ease-in-out infinite",
        "balloon-float": "balloon-float 6s ease-in-out infinite",
        "confetti-fall": "confetti-fall 5s linear infinite",
        "wordmark-shine": "wordmark-shine 8s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
