
import React from 'react';

const BotIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M15.5 2.5a.5.5 0 0 0-1 0V3h-5V2.5a.5.5 0 0 0-1 0V3H6a2 2 0 0 0-2 2v2.1a1 1 0 0 0 .553.894l1.229.614a1 1 0 0 1 .665 1.13l-.423 1.27a1 1 0 0 0 .428 1.164l1.27.847a1 1 0 0 1 .552 1.373l-.687 1.373A1 1 0 0 0 7 18.5V20a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1.5a1 1 0 0 0-.584-1.895l-.687-1.373a1 1 0 0 1 .552-1.373l1.27-.847a1 1 0 0 0 .428-1.164l-.423-1.27a1 1 0 0 1 .665-1.13l1.229-.614A1 1 0 0 0 20 7.1V5a2 2 0 0 0-2-2h-2.5V2.5Z" />
  </svg>
);

export default BotIcon;
