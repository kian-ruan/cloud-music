import { cn } from "@/utils/cn";
import "./style.css";

interface MusicLogoProps {
  size?: number;
  backgroundColor?: string;
  fillColor?: string;
  playing?: boolean;
  className?: string;
}

export function MusicLogo({
  size = 48,
  backgroundColor = "#171827",
  fillColor = "#03dd6c",
  playing = true,
  className,
}: MusicLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={cn("music-logo", className)}
      data-playing={playing}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="48" height="48" rx="12" fill={backgroundColor} />
      <g fill={fillColor}>
        <path d="M19 11.6a2 2 0 0 1 2.5-1.94l9.1 2.36a2 2 0 1 1-1 3.87L23 14.2v15.6c0 3.87-3.42 6.7-7.9 6.7-3.84 0-6.6-1.93-6.6-4.7 0-3.08 3.12-5.5 7.15-5.5 1.2 0 2.34.19 3.35.57V11.6Z" />
        <g className="music-logo__bars">
          <rect x="25.75" y="26.5" width="4" height="10" rx="1.5" />
          <rect x="31.5" y="21.5" width="4" height="15" rx="1.5" />
          <rect x="37.25" y="24.5" width="4" height="12" rx="1.5" />
        </g>
      </g>
    </svg>
  );
}
