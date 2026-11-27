import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5" />
  </Icon>
);

export const UserIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="8.2" r="3.6" />
    <path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" />
  </Icon>
);

export const BagIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5.5 8.5h13l-1 11.5h-11z" />
    <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
  </Icon>
);

export const ChevronDownIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m7 10 5 5 5-5" />
  </Icon>
);

export const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
);

export const ArrowRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 12h15" />
    <path d="m14 7 5 5-5 5" />
  </Icon>
);

/** Main qui glisse (« swipe to turn »). */
export const SwipeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9.5 13.5V6.8a1.3 1.3 0 0 1 2.6 0v5.4" />
    <path d="M12.1 11.2a1.3 1.3 0 0 1 2.6 0v1.4" />
    <path d="M14.7 11.9a1.3 1.3 0 0 1 2.6.2v3.2c0 3-2 5.2-4.9 5.2h-.9c-1.6 0-2.6-.6-3.6-1.8l-2.4-3a1.3 1.3 0 0 1 2-1.6l1.9 1.8" />
    <path d="M4 5h4M6 3 4 5l2 2" />
  </Icon>
);

/** Doigt qui touche (« tap a piece »). */
export const TapIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9.5 14V7.3a1.3 1.3 0 0 1 2.6 0v5.4" />
    <path d="M12.1 11.7a1.3 1.3 0 0 1 2.6 0v1.4" />
    <path d="M14.7 12.4a1.3 1.3 0 0 1 2.6.2v3.2c0 3-2 5.2-4.9 5.2h-.9c-1.6 0-2.6-.6-3.6-1.8l-2.4-3a1.3 1.3 0 0 1 2-1.6l1.9 1.8" />
    <path d="M7 5.2a4 4 0 0 1 7.6 0" opacity="0.6" />
  </Icon>
);
