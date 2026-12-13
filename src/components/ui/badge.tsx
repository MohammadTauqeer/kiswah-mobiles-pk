import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 [&>svg]:size-3 gap-1",
  {
    variants: {
      variant: {
        default:
          "border-[#6D28D9]/30 bg-[#6D28D9]/12 text-[#5B21B6] hover:border-[#10B981] hover:text-[#059669] dark:border-[#6D28D9]/50 dark:bg-[#6D28D9]/20 dark:text-[#DDD6FE] dark:hover:text-[#10B981]",
        emerald:
          "border-[#10B981]/40 bg-[#10B981]/12 text-[#047857] hover:bg-[#10B981]/20 dark:border-[#10B981]/50 dark:bg-[#10B981]/15 dark:text-[#34D399] dark:hover:bg-[#10B981]/25",
        secondary:
          "border-border bg-secondary text-text-secondary hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981]",
        destructive:
          "border-[#EF4444]/40 bg-[#EF4444]/12 text-[#B91C1C] dark:border-[#EF4444]/50 dark:bg-[#EF4444]/15 dark:text-[#FCA5A5]",
        outline:
          "border-border text-foreground hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({
  className,
  variant,
  ...props
}: BadgeProps): React.ReactElement {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { badgeVariants };
