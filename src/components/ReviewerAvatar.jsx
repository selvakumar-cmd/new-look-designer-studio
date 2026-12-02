import React, { useState } from 'react';

function getInitials(name) {
  const parts = String(name || 'NL')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'NL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function GoogleGIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45c-.28 1.49-1.12 2.75-2.38 3.6v2.99h3.85c2.25-2.07 3.57-5.13 3.57-8.62z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.85-2.99c-1.07.72-2.44 1.15-4.1 1.15-3.15 0-5.82-2.13-6.77-4.99H1.25v3.08C3.23 21.27 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.23 14.26A7.18 7.18 0 0 1 4.85 12c0-.79.14-1.55.38-2.26V6.66H1.25A12 12 0 0 0 0 12c0 1.94.46 3.77 1.25 5.34l3.98-3.08z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0 7.3 0 3.23 2.73 1.25 6.66l3.98 3.08c.95-2.86 3.62-4.99 6.77-4.99z"
      />
    </svg>
  );
}

export default function ReviewerAvatar({ name, avatar, size = 'md' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'lg'
      ? 'w-14 h-14 text-sm'
      : 'w-11 h-11 text-xs';

  const showImg = Boolean(avatar && !imgFailed);

  return (
    <div
      className={`${dims} rounded-full p-0.5 bg-gradient-to-br from-[#C89B3C] via-[#F1D58A] to-[#8A6118] shadow-md shrink-0 overflow-hidden`}
      title={name}
    >
      {showImg ? (
        <img
          src={avatar}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover rounded-full bg-[#141418]"
        />
      ) : (
        <div className="w-full h-full rounded-full bg-[#18181F] flex items-center justify-center font-crest font-bold tracking-wider text-[#F1D58A]">
          {getInitials(name)}
        </div>
      )}
    </div>
  );
}
