import { useState } from 'react';

export function SchoolCrest() {
  const [imgFailed, setImgFailed] = useState(false);

  const logoSrc = `${import.meta.env.BASE_URL}assets/aistudio/logo_74aa6821.png`;

  return (
    <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-2xl border border-borderline bg-canvas p-2">
      {!imgFailed ? (
        <img
          src={logoSrc}
          alt="Logo SMK Negeri 1 Murung Pudak"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-label="Lambang SMK Negeri 1 Murung Pudak">
          <path d="M50 6 L88 22 V52 C88 73 72 88 50 95 C28 88 12 73 12 52 V22 Z" fill="#0F5C5C" stroke="#0B4747" strokeWidth="3" />
          <path d="M50 14 L80 27 V51 C80 68 67 80 50 86 C33 80 20 68 20 51 V27 Z" fill="none" stroke="#D1FAE5" strokeWidth="2" />
          <polygon points="50,24 55,36 68,36 57,44 61,56 50,48 39,56 43,44 32,36 45,36" fill="#FDE68A" />
          <path d="M32 63 Q50 56 68 63 L68 74 Q50 68 32 74 Z" fill="#FFFFFF" />
          <line x1="50" y1="60" x2="50" y2="71" stroke="#0F5C5C" strokeWidth="2" />
          <text
            x="50"
            y="83"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            SMKN 1 MP
          </text>
        </svg>
      )}
    </div>
  );
}
