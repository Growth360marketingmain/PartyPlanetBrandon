import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Premium button system.
 * Surfaces (gradient highlight, hairline borders, pressed compression) live in
 * index.css as `.btn-*` classes so every variant shares one tuned motion curve.
 */
const buttonVariants = cva(
  "btn-base inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-[0.875rem] font-semibold leading-none tracking-[-0.01em] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "btn-primary",
        destructive: "btn-destructive",
        outline: "btn-secondary",
        secondary: "btn-secondary",
        tertiary: "btn-tertiary",
        ghost: "btn-tertiary",
        link: "btn-link h-auto px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-[18px]",
        sm: "h-8 rounded-[8px] px-3 text-[0.8125rem]",
        lg: "h-12 rounded-[12px] px-6 text-[0.9375rem]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
