import * as React from "react";
import { cn } from "@/lib/utils";

interface KiswahLogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Sleek rounded-square dark obsidian (#09090B) emblem containing a Royal Purple
 * (#6D28D9) to Emerald Green (#10B981) metallic gradient smartphone frame,
 * sharp geometric KM monogram, and subtle wireless signal waves.
 */
export function KiswahLogoMark({
  size = 36,
  className,
}: KiswahLogoMarkProps): React.ReactElement {
  const uid = React.useId().replace(/:/g, "");
  const borderId = `km-border-${uid}`;
  const glowPurpleId = `km-glow-p-${uid}`;
  const glowEmeraldId = `km-glow-e-${uid}`;
  const metalId = `km-metal-${uid}`;
  const monogramId = `km-mono-${uid}`;
  const signalId = `km-sig-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 drop-shadow-sm", className)}
    >
      <defs>
        <linearGradient
          id={borderId}
          x1="4"
          y1="4"
          x2="60"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#27272A" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0.75" />
        </linearGradient>
        <radialGradient id={glowPurpleId} cx="25%" cy="22%" r="55%">
          <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={glowEmeraldId} cx="78%" cy="80%" r="52%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={metalId}
          x1="16"
          y1="10"
          x2="46"
          y2="54"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6D28D9" />
          <stop offset="48%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient
          id={monogramId}
          x1="20"
          y1="24"
          x2="42"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E4E4E7" />
          <stop offset="100%" stopColor="#6EE7B7" />
        </linearGradient>
        <linearGradient
          id={signalId}
          x1="48"
          y1="9"
          x2="56"
          y2="17"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>

      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="15"
        fill="#09090B"
        stroke={`url(#${borderId})`}
        strokeWidth="1.5"
      />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14.5"
        fill={`url(#${glowPurpleId})`}
      />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14.5"
        fill={`url(#${glowEmeraldId})`}
      />

      <rect
        x="16"
        y="10"
        width="30"
        height="44"
        rx="6"
        fill="#0D0D14"
        stroke={`url(#${metalId})`}
        strokeWidth="2.4"
      />
      <rect
        x="26.5"
        y="13.5"
        width="9"
        height="2"
        rx="1"
        fill={`url(#${metalId})`}
        opacity="0.9"
      />
      <rect
        x="25"
        y="49.2"
        width="12"
        height="1.8"
        rx="0.9"
        fill="#10B981"
        opacity="0.8"
      />

      <path
        d="M20.8 24.5 V39.5 M28.2 24.5 L22 32 L28.4 39.5 M32.6 39.5 V24.5 L36.8 32.8 L41 24.5 V39.5"
        stroke={`url(#${monogramId})`}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M48.5 13 A4.5 4.5 0 0 1 52.5 17"
        stroke={`url(#${signalId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M49 9.5 A7.5 7.5 0 0 1 56 16.5"
        stroke="#10B981"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}
