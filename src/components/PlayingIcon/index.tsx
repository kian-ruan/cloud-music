import { cn } from "@/utils/cn";
import "./style.css";
export function PlayingIcon(props: { className?: string }) {
  const { className } = props;
  return (
    <div className={cn("playing-icon", className)}>
      <span />
      <span />
      <span />
    </div>
  );
}