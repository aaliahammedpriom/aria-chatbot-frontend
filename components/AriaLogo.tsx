import React from "react";

interface AriaLogoProps {
  className?: string;
}

export function AriaLogo({ className = "h-5 w-5" }: AriaLogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="6"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M8.5 16L12 7.5L15.5 16"
        stroke="#34D399"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.75 13.25H14.25"
        stroke="#34D399"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
