import React from 'react';
import { PoemMotif } from '../types';

interface BookMotifProps {
  motif: PoemMotif;
  className?: string;
}

export const BookMotifIllustration: React.FC<BookMotifProps> = ({ motif, className = 'w-28 h-28' }) => {
  switch (motif) {
    case 'botanical':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <path
            d="M60 105C60 72 60 44 60 18"
            stroke="#3C5A45"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M60 82C42 78 30 64 31 48C45 50 56 62 60 82Z"
            fill="#8EA885"
            fillOpacity="0.28"
            stroke="#3C5A45"
            strokeWidth="1.4"
          />
          <path
            d="M60 66C78 60 88 46 86 30C72 34 62 46 60 66Z"
            fill="#8EA885"
            fillOpacity="0.28"
            stroke="#3C5A45"
            strokeWidth="1.4"
          />
          <path
            d="M60 48C48 41 42 30 45 20C55 24 60 35 60 48Z"
            fill="#D49B38"
            fillOpacity="0.26"
            stroke="#8C6223"
            strokeWidth="1.3"
          />
          <circle cx="60" cy="18" r="5" fill="#D49B38" fillOpacity="0.4" stroke="#8C6223" strokeWidth="1.3" />
          <circle cx="48" cy="28" r="2" fill="#A83B4A" fillOpacity="0.65" />
          <circle cx="74" cy="24" r="1.8" fill="#A83B4A" fillOpacity="0.65" />
        </svg>
      );
    case 'coastal':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <circle cx="84" cy="30" r="10" fill="#D49B38" fillOpacity="0.3" stroke="#9C7125" strokeWidth="1.3" />
          <path
            d="M22 80C32 74 42 74 52 80C62 86 72 86 82 80C90 75 96 76 102 79"
            stroke="#3B5B78"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M18 92C28 86 38 86 48 92C58 98 68 98 78 92C86 87 94 88 102 92"
            stroke="#3B5B78"
            strokeWidth="1.3"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
          <path
            d="M38 71L62 71L70 61L52 61L45 48L38 61L30 61L38 71Z"
            fill="#F3E5CA"
            stroke="#5E4632"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M45 48V71" stroke="#5E4632" strokeWidth="1.2" />
          <circle cx="45" cy="42" r="2.5" fill="#D49B38" />
        </svg>
      );
    case 'celestial':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <path
            d="M68 24C51 26 39 40 41 58C43 75 58 88 76 86C62 82 54 68 56 52C57 40 61 31 68 24Z"
            fill="#D49B38"
            fillOpacity="0.28"
            stroke="#8C6223"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M84 36L86 42L92 44L86 46L84 52L82 46L76 44L82 42L84 36Z" stroke="#3B5B78" strokeWidth="1.3" />
          <path d="M32 34L33.5 38L37.5 39.5L33.5 41L32 45L30.5 41L26.5 39.5L30.5 38L32 34Z" stroke="#8C6223" strokeWidth="1.2" />
          <circle cx="88" cy="70" r="2" fill="#3B5B78" fillOpacity="0.65" />
          <circle cx="34" cy="74" r="1.8" fill="#8C6223" fillOpacity="0.6" />
        </svg>
      );
    case 'hearth':
    default:
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <ellipse cx="60" cy="68" rx="22" ry="20" fill="#A83B4A" fillOpacity="0.18" stroke="#7E2B37" strokeWidth="1.4" />
          <path d="M42 58C52 50 68 50 78 58" stroke="#7E2B37" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M40 69C52 62 68 62 80 69" stroke="#7E2B37" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M44 79C54 73 66 73 76 79" stroke="#7E2B37" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M32 94L88 38" stroke="#6E472B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="89" cy="37" r="3" fill="#D49B38" stroke="#6E472B" strokeWidth="1.2" />
        </svg>
      );
  }
};
