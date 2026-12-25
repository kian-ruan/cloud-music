import { Disc3 } from "lucide-react";
import "./index.less";
import { cn } from "@/utils/cn";
export type EmptyProps = {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  className?: string;
}

export function Empty(props: EmptyProps) {
  const { icon, title, description, className } = props;
  return (
    <div className={cn("empty-state flex flex-col items-center justify-center gap-2", className)}>
      {icon || <Disc3 size={60} strokeWidth={1} className="text-[#FFFFFF4D]" />}
      {title && <div className="text-[#FFFFFF4D]">{title}</div>}
      {description && <div className="text-[#FFFFFF4D]">{description}</div>}
    </div>
  );
}
