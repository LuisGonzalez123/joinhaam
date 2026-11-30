type IconProps = {
  size?: number;
  className?: string;
};

/** Mobile `assets/icons/nav_bar/house.svg` */
export function HouseIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M15 20.9992V12.9992C15 12.734 14.8946 12.4796 14.7071 12.2921C14.5196 12.1046 14.2652 11.9992 14 11.9992H10C9.73478 11.9992 9.48043 12.1046 9.29289 12.2921C9.10536 12.4796 9 12.734 9 12.9992V20.9992M3 9.99968C2.99993 9.70875 3.06333 9.4213 3.18579 9.1574C3.30824 8.89349 3.4868 8.65948 3.709 8.47168L10.709 2.47168C11.07 2.16659 11.5274 1.9992 12 1.9992C12.4726 1.9992 12.93 2.16659 13.291 2.47168L20.291 8.47168C20.5132 8.65948 20.6918 8.89349 20.8142 9.1574C20.9367 9.4213 21.0001 9.70875 21 9.99968V18.9997C21 19.5301 20.7893 20.0388 20.4142 20.4139C20.0391 20.789 19.5304 20.9997 19 20.9997H5C4.46957 20.9997 3.96086 20.789 3.58579 20.4139C3.21071 20.0388 3 19.5301 3 18.9997V9.99968Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Mobile `assets/icons/nav_bar/clipboard.svg` (for you tab) */
export function ClipboardIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M8 12.2H15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 16.2H12.38"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 6H14C16 6 16 5 16 4C16 2 15 2 14 2H10C9 2 8 2 8 4C8 6 9 6 10 6Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 4.02C19.33 4.2 21 5.43 21 10V16C21 20 20 22 15 22H9C4 22 3 20 3 16V10C3 5.44 4.67 4.2 8 4.02"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Mobile `assets/icons/nav_bar/menu.svg` (launcher tab) */
export function MenuIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M3 7.00049H21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M3 12H21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M3 16.999H21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Mobile `assets/icons/fyp/heart_outline.svg` (like control) */
export function HeartIcon({ size = 24, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
    >
      <path
        d="M8 14.25 6.84 13.2C2.72 9.46 0 7.0 0 4.5A4.16 4.16 0 0 1 4.25.25C5.72.25 7.13.93 8 2.02 8.87.93 10.28.25 11.75.25A4.16 4.16 0 0 1 16 4.5c0 2.5-2.72 4.96-6.84 8.71L8 14.25Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Mobile `assets/icons/nav_bar/notification.svg` */
export function BellIcon({ size = 22, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M12.0204 1.99951C8.34039 1.99951 5.36039 4.97951 5.36039 8.65951V10.7595C5.36039 11.4395 5.08039 12.4595 4.73039 13.0395L3.46039 15.1595C2.68039 16.4695 3.22039 17.9295 4.66039 18.4095C9.44039 19.9995 14.6104 19.9995 19.3904 18.4095C20.7404 17.9595 21.3204 16.3795 20.5904 15.1595L19.3204 13.0395C18.9704 12.4595 18.6904 11.4295 18.6904 10.7595V8.65951C18.6804 4.99951 15.6804 1.99951 12.0204 1.99951Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M15.332 18.8188C15.332 20.6493 13.8317 22.1496 12.0014 22.1496C11.0913 22.1496 10.2511 21.7695 9.65106 21.1694C9.05096 20.5692 8.6709 19.7291 8.6709 18.8188"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Mobile `assets/icons/user.svg` */
export function UserIcon({ size = 18, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden
    >
      <path
        d="M9 9C11.071 9 12.75 7.32107 12.75 5.25C12.75 3.17893 11.071 1.5 9 1.5C6.92893 1.5 5.25 3.17893 5.25 5.25C5.25 7.32107 6.92893 9 9 9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.4426 16.5C15.4426 13.5975 12.5551 11.25 9.00015 11.25C5.44511 11.25 2.55762 13.5975 2.55762 16.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Mobile `assets/icons/figma_comment.svg` */
export function MessagesIcon({ size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M12 20.25C16.97 20.25 21 16.556 21 12C21 7.444 16.97 3.75 12 3.75C7.03 3.75 3 7.444 3 12C3 14.104 3.859 16.023 5.273 17.48C5.705 17.927 6.013 18.52 5.859 19.121C5.69037 19.7782 5.37478 20.3885 4.936 20.906C5.28714 20.9691 5.64324 21.0005 6 21C7.282 21 8.47 20.598 9.445 19.913C10.255 20.133 11.113 20.25 12 20.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Overflow / more actions (Reddit-style guest menu). */
export function MoreHorizontalIcon({ size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </svg>
  );
}

/** Send / post comment — single arrow (Congress.gov-style), not a plane. */
export function SendIcon({ size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M5 12h12.5M13 6.5 18.5 12 13 17.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Mobile share arrow (`assets/icons/state_picker/share.svg` shape) */
export function ShareIcon({ size = 18, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M15 3.75h5.25V9M20.25 3.75 12.75 11.25M12 5.25H8.25A3.75 3.75 0 0 0 4.5 9v8.25A3.75 3.75 0 0 0 8.25 21h8.25a3.75 3.75 0 0 0 3.75-3.75V13.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
