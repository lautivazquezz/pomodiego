import React from 'react';
import { BadgeIconId } from '../utils/achievements';

interface IconProps {
  className?: string;
}

export const PixelFlagArgentina: React.FC<IconProps> = ({ className = 'h-6 w-9' }) => (
  <svg
    viewBox="0 0 18 12"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 border-2 border-[#101820] ${className}`}
    aria-label="Bandera de Argentina"
  >
    <rect x="0" y="0" width="18" height="4" fill="#74ACDF" />
    <rect x="0" y="4" width="18" height="4" fill="#F8F5E9" />
    <rect x="0" y="8" width="18" height="4" fill="#74ACDF" />
    {/* Pixel Sol de Mayo */}
    <rect x="8" y="5" width="2" height="2" fill="#F4C542" />
    <rect x="7" y="5" width="1" height="1" fill="#D9A31E" />
    <rect x="10" y="6" width="1" height="1" fill="#D9A31E" />
  </svg>
);

export const PixelFlagEngland: React.FC<IconProps> = ({ className = 'h-6 w-9' }) => (
  <svg
    viewBox="0 0 18 12"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 border-2 border-[#101820] ${className}`}
    aria-label="Bandera de Inglaterra"
  >
    <rect x="0" y="0" width="18" height="12" fill="#F8F5E9" />
    <rect x="8" y="0" width="2" height="12" fill="#D63031" />
    <rect x="0" y="5" width="18" height="2" fill="#D63031" />
  </svg>
);

export const PixelBall: React.FC<IconProps & { dimmed?: boolean }> = ({
  className = 'h-4 w-4',
  dimmed = false,
}) => (
  <svg viewBox="0 0 10 10" shapeRendering="crispEdges" className={`pixelated ${className}`}>
    <rect x="3" y="0" width="4" height="1" fill="#101820" />
    <rect x="1" y="1" width="2" height="1" fill="#101820" />
    <rect x="7" y="1" width="2" height="1" fill="#101820" />
    <rect x="0" y="3" width="1" height="4" fill="#101820" />
    <rect x="9" y="3" width="1" height="4" fill="#101820" />
    <rect x="1" y="7" width="1" height="1" fill="#101820" />
    <rect x="8" y="7" width="1" height="1" fill="#101820" />
    <rect x="2" y="8" width="1" height="1" fill="#101820" />
    <rect x="7" y="8" width="1" height="1" fill="#101820" />
    <rect x="3" y="9" width="4" height="1" fill="#101820" />
    {/* Fill */}
    <rect x="3" y="1" width="4" height="8" fill={dimmed ? '#94A3B8' : '#F8F5E9'} />
    <rect x="1" y="2" width="8" height="5" fill={dimmed ? '#94A3B8' : '#F8F5E9'} />
    <rect x="2" y="7" width="6" height="1" fill={dimmed ? '#94A3B8' : '#F8F5E9'} />
    {/* Pentagons */}
    <rect x="4" y="4" width="2" height="2" fill={dimmed ? '#475569' : '#101820'} />
    <rect x="2" y="2" width="1" height="1" fill={dimmed ? '#475569' : '#101820'} />
    <rect x="7" y="2" width="1" height="1" fill={dimmed ? '#475569' : '#101820'} />
    <rect x="2" y="6" width="1" height="1" fill={dimmed ? '#475569' : '#101820'} />
    <rect x="7" y="6" width="1" height="1" fill={dimmed ? '#475569' : '#101820'} />
  </svg>
);

export const PixelTrophy: React.FC<IconProps> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixelated ${className}`}>
    {/* Crisp dark outline so trophy pops on both light and gold backgrounds */}
    <rect x="3" y="1" width="10" height="1" fill="#101820" />
    <rect x="1" y="2" width="2" height="4" fill="#101820" />
    <rect x="13" y="2" width="2" height="4" fill="#101820" />
    <rect x="3" y="6" width="1" height="3" fill="#101820" />
    <rect x="12" y="6" width="1" height="3" fill="#101820" />
    <rect x="4" y="9" width="2" height="2" fill="#101820" />
    <rect x="10" y="9" width="2" height="2" fill="#101820" />
    <rect x="4" y="11" width="8" height="4" fill="#101820" />
    {/* Cup Gold */}
    <rect x="4" y="2" width="8" height="2" fill="#F4C542" />
    <rect x="2" y="3" width="2" height="2" fill="#D9A31E" />
    <rect x="12" y="3" width="2" height="2" fill="#D9A31E" />
    <rect x="4" y="4" width="8" height="4" fill="#F4C542" />
    <rect x="5" y="3" width="2" height="4" fill="#FFF3B0" />
    <rect x="5" y="8" width="6" height="2" fill="#D9A31E" />
    <rect x="7" y="10" width="2" height="2" fill="#F4C542" />
    <rect x="5" y="12" width="6" height="2" fill="#438B45" />
    <rect x="6" y="12" width="4" height="1" fill="#74ACDF" />
  </svg>
);

export const PixelMate: React.FC<IconProps> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={`pixelated ${className}`}>
    {/* Steam */}
    <rect x="5" y="0" width="1" height="2" fill="#74ACDF" />
    <rect x="8" y="1" width="1" height="2" fill="#74ACDF" />
    {/* Bombilla */}
    <rect x="9" y="2" width="2" height="1" fill="#CBD5E1" />
    <rect x="8" y="3" width="1" height="3" fill="#CBD5E1" />
    {/* Yerba */}
    <rect x="4" y="5" width="6" height="2" fill="#438B45" />
    {/* Gourd */}
    <rect x="3" y="6" width="8" height="5" fill="#7C4A2D" />
    <rect x="4" y="11" width="6" height="2" fill="#5A341E" />
    <rect x="4" y="7" width="2" height="3" fill="#A0623E" />
  </svg>
);

export const PixelJersey: React.FC<IconProps & { number?: number }> = ({
  className = 'h-6 w-6',
  number,
}) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`pixelated ${className}`}>
    <rect x="4" y="1" width="8" height="2" fill="#102A43" />
    <rect x="1" y="3" width="3" height="4" fill="#74ACDF" />
    <rect x="12" y="3" width="3" height="4" fill="#74ACDF" />
    <rect x="4" y="2" width="2" height="13" fill="#74ACDF" />
    <rect x="6" y="2" width="2" height="13" fill="#F8F5E9" />
    <rect x="8" y="2" width="2" height="13" fill="#74ACDF" />
    <rect x="10" y="2" width="2" height="13" fill="#F8F5E9" />
    <rect x="6" y="2" width="4" height="1" fill="#102A43" />
    {number !== undefined && (
      <text
        x="8"
        y="11"
        textAnchor="middle"
        fill="#101820"
        fontSize="6"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {number}
      </text>
    )}
  </svg>
);

export const PixelWhistle: React.FC<IconProps> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={`pixelated ${className}`}>
    <rect x="2" y="5" width="7" height="5" fill="#94A3B8" />
    <rect x="9" y="5" width="4" height="2" fill="#CBD5E1" />
    <rect x="3" y="6" width="2" height="2" fill="#102A43" />
    <rect x="4" y="3" width="2" height="2" fill="#F4C542" />
  </svg>
);

export const PixelNewspaper: React.FC<IconProps> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 14 14" shapeRendering="crispEdges" className={`pixelated ${className}`}>
    <rect x="1" y="1" width="12" height="12" fill="#F8F5E9" stroke="#101820" strokeWidth="1" />
    <rect x="2" y="2" width="10" height="2" fill="#102A43" />
    <rect x="2" y="5" width="5" height="4" fill="#74ACDF" />
    <rect x="8" y="5" width="4" height="1" fill="#102A43" />
    <rect x="8" y="7" width="4" height="1" fill="#102A43" />
    <rect x="2" y="10" width="10" height="1" fill="#102A43" />
  </svg>
);

// Custom pixel-art achievement badges (12 unique emblems)
export const PixelAchievementBadge: React.FC<{
  icon: BadgeIconId;
  unlocked: boolean;
  className?: string;
}> = ({ icon, unlocked, className = 'h-12 w-12' }) => {
  const cMain = unlocked ? '#F4C542' : '#64748B';
  const cSec = unlocked ? '#74ACDF' : '#475569';
  const cAcc = unlocked ? '#438B45' : '#334155';
  const cRed = unlocked ? '#D63031' : '#475569';
  const cWhite = unlocked ? '#F8F5E9' : '#94A3B8';

  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${className}`}
    >
      {/* Shield Frame */}
      <rect x="2" y="1" width="12" height="12" fill="#101820" />
      <rect x="4" y="13" width="8" height="2" fill="#101820" />
      <rect x="6" y="15" width="4" height="1" fill="#101820" />
      <rect x="3" y="2" width="10" height="10" fill={unlocked ? '#102A43' : '#1E293B'} />
      <rect x="5" y="12" width="6" height="2" fill={unlocked ? '#102A43' : '#1E293B'} />

      {icon === 'boot' && (
        <>
          <rect x="4" y="4" width="3" height="6" fill={cWhite} />
          <rect x="4" y="8" width="8" height="3" fill={cMain} />
          <rect x="5" y="11" width="1" height="1" fill={cWhite} />
          <rect x="8" y="11" width="1" height="1" fill={cWhite} />
          <rect x="11" y="11" width="1" height="1" fill={cWhite} />
        </>
      )}

      {icon === 'ball' && (
        <>
          <rect x="5" y="4" width="6" height="6" fill={cWhite} />
          <rect x="7" y="6" width="2" height="2" fill="#101820" />
          <rect x="4" y="5" width="1" height="4" fill={cSec} />
          <rect x="11" y="5" width="1" height="4" fill={cSec} />
        </>
      )}

      {icon === 'hattrick' && (
        <>
          <rect x="6" y="3" width="4" height="3" fill={cMain} />
          <rect x="4" y="7" width="3" height="3" fill={cWhite} />
          <rect x="9" y="7" width="3" height="3" fill={cWhite} />
          <rect x="6" y="10" width="4" height="2" fill={cSec} />
        </>
      )}

      {icon === 'clean_ball' && (
        <>
          <rect x="5" y="4" width="6" height="6" fill={cWhite} />
          <rect x="4" y="3" width="2" height="2" fill={cMain} />
          <rect x="11" y="3" width="1" height="2" fill={cMain} />
          <rect x="7" y="6" width="2" height="2" fill={cSec} />
        </>
      )}

      {icon === 'mate' && (
        <>
          <rect x="9" y="3" width="2" height="3" fill={cWhite} />
          <rect x="5" y="6" width="6" height="2" fill={cAcc} />
          <rect x="5" y="8" width="6" height="4" fill={cMain} />
        </>
      )}

      {icon === 'flame' && (
        <>
          <rect x="7" y="3" width="2" height="2" fill={cRed} />
          <rect x="5" y="5" width="6" height="5" fill={cRed} />
          <rect x="6" y="7" width="4" height="4" fill={cMain} />
          <rect x="7" y="9" width="2" height="2" fill={cWhite} />
        </>
      )}

      {icon === 'skull_flag' && (
        <>
          <rect x="4" y="4" width="8" height="6" fill={cWhite} />
          <rect x="7" y="4" width="2" height="6" fill={cRed} />
          <rect x="4" y="6" width="8" height="2" fill={cRed} />
          <rect x="4" y="10" width="8" height="2" fill={cSec} />
        </>
      )}

      {icon === 'book_trophy' && (
        <>
          <rect x="4" y="4" width="4" height="7" fill={cSec} />
          <rect x="8" y="4" width="4" height="7" fill={cWhite} />
          <rect x="6" y="6" width="4" height="3" fill={cMain} />
        </>
      )}

      {icon === 'star_30' && (
        <>
          <rect x="7" y="3" width="2" height="9" fill={cMain} />
          <rect x="4" y="6" width="8" height="2" fill={cMain} />
          <rect x="5" y="5" width="6" height="4" fill={cWhite} />
          <rect x="6" y="6" width="4" height="2" fill={cMain} />
        </>
      )}

      {icon === 'world_cup' && (
        <>
          <rect x="5" y="3" width="6" height="4" fill={cMain} />
          <rect x="6" y="7" width="4" height="3" fill={cMain} />
          <rect x="5" y="10" width="6" height="2" fill={cAcc} />
          <rect x="6" y="4" width="2" height="2" fill={cWhite} />
        </>
      )}

      {icon === 'phoenix' && (
        <>
          <rect x="4" y="5" width="2" height="4" fill={cRed} />
          <rect x="10" y="5" width="2" height="4" fill={cRed} />
          <rect x="6" y="4" width="4" height="6" fill={cMain} />
          <rect x="7" y="6" width="2" height="2" fill={cWhite} />
        </>
      )}

      {icon === 'three_stars' && (
        <>
          <rect x="7" y="3" width="2" height="2" fill={cMain} />
          <rect x="4" y="6" width="2" height="2" fill={cMain} />
          <rect x="10" y="6" width="2" height="2" fill={cMain} />
          <rect x="5" y="9" width="6" height="2" fill={cSec} />
          <rect x="6" y="10" width="4" height="1" fill={cWhite} />
        </>
      )}
    </svg>
  );
};
