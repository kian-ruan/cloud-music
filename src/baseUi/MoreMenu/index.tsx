import { cn } from "@/utils/cn";
import { Menu } from "@base-ui/react/menu";
import type { ReactNode } from "react";

export interface MenuItem {
  key: string;
  label?: string;
  icon?: ReactNode;
  type?: "item" | "divider";
  danger?: boolean;
  disabled?: boolean;
  active?: boolean;
  onClick?: () => void;
}

export interface MoreMenuProps {
  items: MenuItem[];
  children: ReactNode;
  placement?:
    | "top-start"
    | "top-end"
    | "bottom-start"
    | "bottom-end"
    | "top-center"
    | "bottom-center";
  offset?: number;
  className?: string;
  onOpenChange?: (open: boolean) => void;
  classNames?: {
    root?: string;
    trigger?: string;
    positioner?: string;
    popup?: string;
    item?: string;
    separator?: string;
  };
}

export function MoreMenu({
  items,
  children,
  placement = "bottom-end",
  offset = 6,
  className,
  classNames,
  onOpenChange,
}: MoreMenuProps) {
  const [side, align] = placement.split("-") as [
    "top" | "bottom",
    "start" | "end",
  ];

  return (
    <Menu.Root onOpenChange={onOpenChange}>
      <Menu.Trigger
        className={`inline-flex items-center justify-center outline-none ${className ?? ""}`}
      >
        {children}
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner
          side={side}
          align={align}
          sideOffset={offset}
          className="z-[9999]"
        >
          <Menu.Popup
            className={cn(
              `min-w-[140px] overflow-hidden rounded-lg
              bg-[#FFF]/15 backdrop-blur-lg p-1.5
              shadow-xl shadow-black/30
              outline-none
              data-[open]:animate-in`,
              classNames?.popup,
            )}
          >
            {items.map((item) => {
              if (item.type === "divider") {
                return (
                  <Menu.Separator
                    key={item.key}
                    className="my-1 h-px bg-white/10"
                  />
                );
              }

              return (
                <Menu.Item
                  key={item.key}
                  disabled={item.disabled}
                  onClick={item.onClick}
                  className={cn(
                    `flex cursor-pointer select-none
                    items-center gap-1 rounded-md
                    p-2 text-[12px]
                    outline-none transition-colors`,
                    item.danger ? "text-red-400 data-[highlighted]:bg-white/10" : "text-white/70",
                    item.disabled && "cursor-not-allowed! opacity-40 ",
                    !item.danger && !item.disabled && `data-[highlighted]:bg-white/10 data-highlighted:text-(--app-theme-color)`,
                    item.active ? "bg-white/10 text-(--app-theme-color)" : "",
                  )}
                >
                  {item.icon && (
                    <span className="flex shrink-0 items-center size-4">
                      {item.icon}
                    </span>
                  )}

                  <span>
                    {item.label} {item.active}
                  </span>
                </Menu.Item>
              );
            })}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
