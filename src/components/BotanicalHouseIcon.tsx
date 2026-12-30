interface BotanicalHouseIconProps {
  className?: string;
}

/**
 * Custom inline line icon uniting a Bengaluru bungalow roofline
 * with a gentle Lalbagh botanical leaf motif.
 */
export function BotanicalHouseIcon({ className = 'w-5 h-5' }: BotanicalHouseIconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4.5 13.2L14 5L23.5 13.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 11.4V21.5C7 22.6 7.9 23.5 9 23.5H19C20.1 23.5 21 22.6 21 21.5V11.4"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Botanical leaf sprout nestled inside the home */}
      <path
        d="M14 23.2V16.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14 18.6C14 15.8 16.3 13.9 18.8 14C18.7 16.5 16.8 18.6 14 18.6Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M14 20.1C14 17.7 11.9 16 9.8 16.1C9.9 18.3 11.6 20.1 14 20.1Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
