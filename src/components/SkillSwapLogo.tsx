interface SkillSwapLogoProps {
  size?: number;
}

export function SkillSwapLogo({ size = 34 }: SkillSwapLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="10" fill="#202124" />
      <circle cx="13.5" cy="14.5" r="3.2" fill="#F5B9CC" />
      <path
        d="M7.5 25.5C7.5 22.3 10.1 19.7 13.5 19.7C16.9 19.7 19.5 22.3 19.5 25.5"
        stroke="#F5B9CC"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="26.5" cy="14.5" r="3.2" fill="#FFE18A" />
      <path
        d="M20.5 25.5C20.5 22.3 23.1 19.7 26.5 19.7C29.9 19.7 32.5 22.3 32.5 25.5"
        stroke="#FFE18A"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M14 29.8H25.5M25.5 29.8L22.6 27.1M25.5 29.8L22.6 32.4"
        stroke="#C8E5C2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 9.2H14.5M14.5 9.2L17.4 6.6M14.5 9.2L17.4 11.9"
        stroke="#FFF9F3"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
