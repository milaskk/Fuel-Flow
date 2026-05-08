import React from 'react';

interface GWMLogoProps {
  className?: string;
  size?: number;
}

export default function GWMLogo({ className = "", size = 24 }: GWMLogoProps) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M50 5C25.147 5 5 18.431 5 35C5 51.569 25.147 65 50 65C74.853 65 95 51.569 95 35C95 18.431 74.853 5 50 5ZM50 60.5C27.246 60.5 8.833 48.243 8.833 33.167C8.833 18.09 27.246 5.833 50 5.833C72.754 5.833 91.167 18.09 91.167 33.167C91.167 48.243 72.754 60.5 50 60.5Z"
        fill="currentColor"
      />
      <path
        d="M48.5 15.5H35.5V40.5C35.5 48.5 28.5 48.5 28.5 48.5C28.5 48.5 21.5 48.5 21.5 40.5H25.5C25.5 45.5 28.5 45.5 28.5 45.5C28.5 45.5 31.5 45.5 31.5 40.5V15.5H18.5V12.5H48.5V15.5Z"
        fill="currentColor"
      />
      <path
        d="M51.5 15.5H64.5V40.5C64.5 48.5 71.5 48.5 71.5 48.5C71.5 48.5 78.5 48.5 78.5 40.5H74.5C74.5 45.5 71.5 45.5 71.5 45.5C71.5 45.5 68.5 45.5 68.5 40.5V15.5H81.5V12.5H51.5V15.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
