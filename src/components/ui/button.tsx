import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#6D28D9] text-white shadow-sm hover:bg-[#10B981] hover:text-white dark:hover:text-[#09090B] hover:shadow-[0_0_20px_rgba(16,185,129,0.25)]",
        emerald:
          "bg-[#10B981] text-white dark:text-[#09090B] font-semibold shadow-sm hover:bg-[#059669] hover:text-white hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]",
        destructive:
          "bg-[#EF4444] text-white shadow-xs hover:bg-[#DC2626]",
        outline:
          "border border-border bg-card text-foreground hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981] hover:bg-[#10B981]/10",
        secondary:
          "bg-secondary text-foreground border border-border hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981]",
        ghost:
          "text-foreground hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#10B981]",
        link:
          "text-[#6D28D9] dark:text-[#A78BFA] underline-offset-4 hover:underline hover:text-[#059669] dark:hover:text-[#10B981]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-6 text-base",
        icon: "size-10",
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

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps): React.ReactElement {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
