import { useId } from "react";

export default function AvengersEmblem({
  className = "h-10 w-10",
  animate = false,
}) {
  const uid = useId().replace(/:/g, "");
  const ringId = `av-ring-${uid}`;
  const letterId = `av-letter-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Tactical Ring */}
      <circle
        cx="32"
        cy="32"
        r="27"
        stroke={`url(#${ringId})`}
        strokeWidth="2.5"
        strokeDasharray="128 14"
        strokeLinecap="round"
        className={animate ? "animate-emblem-spin" : undefined}
      />
      <circle
        cx="32"
        cy="32"
        r="22.5"
        stroke="rgba(56, 189, 248, 0.25)"
        strokeWidth="1"
      />

      {/* Stylized Avengers "A" */}
      <path
        d="M36 10L17.5 50H25.2L29.3 40.5H39.8L42.3 50H49.5L39.6 10H36ZM31.6 34.4L35.7 23.6L38.3 34.4H31.6Z"
        fill={`url(#${letterId})`}
      />

      {/* Arrow Crossbar */}
      <path d="M21 37H46.5L42.5 41.2H18.5L21 37Z" fill="#38BDF8" />
      <path d="M44.5 34.2L50.5 39.1L44.5 44V34.2Z" fill="#10B981" />

      <defs>
        <linearGradient
          id={ringId}
          x1="6"
          y1="6"
          x2="58"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#10B981" />
          <stop offset="0.55" stopColor="#38BDF8" />
          <stop offset="1" stopColor="#10B981" />
        </linearGradient>
        <linearGradient
          id={letterId}
          x1="18"
          y1="10"
          x2="48"
          y2="50"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#F8FAFC" />
          <stop offset="1" stopColor="#A7F3D0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

