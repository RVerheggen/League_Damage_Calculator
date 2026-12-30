"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Details that show on hover and keyboard focus, and on a tap for people without a mouse.
 * With `tapOpensOnly` a tap shows the details first, and `onClick` runs only for a mouse or keyboard.
 */
export function DetailsTooltip({
  content,
  onClick,
  tapOpensOnly = false,
  children,
  ...trigger
}: Omit<ComponentProps<typeof TooltipTrigger>, "onClick" | "content"> & {
  content: ReactNode | ((state: { byTouch: boolean; close: () => void }) => ReactNode);
  onClick?: () => void;
  tapOpensOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [byTouch, setByTouch] = useState(false);
  const pointer = useRef<string>("");
  const openWhenPressed = useRef(false);
  return (
    <Tooltip open={open} onOpenChange={(next) => { setOpen(next); if (next) setByTouch(false); }}>
      <TooltipTrigger
        closeOnClick={false}
        {...trigger}
        onPointerDown={(event) => { pointer.current = event.pointerType; openWhenPressed.current = open && byTouch; }}
        onClick={() => {
          const touched = pointer.current === "touch" || pointer.current === "pen";
          pointer.current = "";
          if (touched) {
            setByTouch(true);
            setOpen(!openWhenPressed.current);
          } else if (onClick) setOpen(false);
          if (!touched || !tapOpensOnly) onClick?.();
        }}
      >
        {children}
      </TooltipTrigger>
      {typeof content === "function" ? content({ byTouch, close: () => setOpen(false) }) : content}
    </Tooltip>
  );
}
