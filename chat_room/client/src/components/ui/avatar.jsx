import * as React from "react";
import { cn } from "@/lib/utils";

function Avatar({ className, ...props }) {
  return (
    <div
      data-slot="avatar"
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full bg-secondary text-secondary-foreground items-center justify-center text-xs font-semibold uppercase",
        className
      )}
      {...props}
    />
  );
}

export { Avatar };
