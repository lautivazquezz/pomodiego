import React from 'react';
import { ACHIEVEMENTS } from '../utils/achievements';
import { CareerStats } from '../utils/stats';
import { MetaStats } from '../utils/storage';
import { PixelAchievementBadge, PixelTrophy } from './PixelIcons';

interface TrophyCabinetProps {
  stats: CareerStats;
  meta: MetaStats;
}

const TIER_STYLES = {
  bronze: 'bg-[#B87333] text-[#F8F5E9]',
  silver: 'bg-[#94A3B8] text-[#101820]',
  gold: 'bg-[#F4C542] text-[#101820]',
  legend: 'bg-[#74ACDF] text-[#101820]',
};

const TIER_LABELS = {
  bronze: 'BRONCE',
  silver: 'PLATA',
  gold: 'ORO',
  legend: 'LEYENDA',
};

export const TrophyCabinet: React.FC<TrophyCabinetProps> = ({ stats, meta }) => {
  const evaluated = ACHIEVEMENTS.map((def) => ({
    def,
    res: def.evaluate(stats, meta),
  }));

  const unlockedCount = evaluated.filter((e) => e.res.unlocked).length;

  return (
    <section className="space-y-5">
      {/* Cabinet Header */}
      <div className="retro-card overflow-hidden">
        <div className="border-b-3 border-[#101820] bg-[#102A43] px-5 py-4 text-[#F8F5E9]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center border-2 border-[#F4C542] bg-[#101820]">
                <PixelTrophy className="h-7 w-7" />
              </div>
              <div>
                <h2 className="font-pixel text-sm uppercase text-[#F4C542]">
                  La Vitrina
                </h2>
                <p className="mt-1 text-xs text-[#98C8F2]">
                  Museo de trofeos, hazañas académicas y gloria eterna
                </p>
              </div>
            </div>

            <div className="border-2 border-[#F4C542] bg-[#101820] px-4 py-2 text-center">
              <p className="font-pixel text-base text-[#F4C542]">
                {unlockedCount}/{ACHIEVEMENTS.length}
              </p>
              <p className="font-pixel-sub text-[9px] uppercase text-[#98C8F2]">
                Desbloqueados
              </p>
            </div>
          </div>
        </div>
        <div className="arg-ribbon h-1.5 w-full" />
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {evaluated.map(({ def, res }) => {
          const pct = Math.min(100, Math.round((res.current / Math.max(1, res.target)) * 100));
          return (
            <div
              key={def.id}
              className={`retro-card relative p-4 transition-transform ${
                res.unlocked
                  ? 'border-[#102A43] dark:border-[#F4C542]/70'
                  : 'opacity-80'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <PixelAchievementBadge
                  icon={def.icon}
                  unlocked={res.unlocked}
                  className="h-14 w-14"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span
                      className={`font-pixel-sub border border-[#101820] px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        res.unlocked ? TIER_STYLES[def.tier] : 'bg-[#334155] text-[#CBD5E1]'
                      }`}
                    >
                      {TIER_LABELS[def.tier]}
                    </span>
                    <span
                      className={`font-pixel-sub text-[9px] font-bold uppercase ${
                        res.unlocked
                          ? 'text-[#438B45] dark:text-[#7ED180]'
                          : 'text-[#102A43]/50 dark:text-[#94A3B8]'
                      }`}
                    >
                      {res.unlocked ? 'CONSEGUIDO' : 'BLOQUEADO'}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-sm font-extrabold text-[#102A43] dark:text-[#F8F5E9]">
                    {def.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#102A43]/70 dark:text-[#98C8F2]/80">
                    {def.description}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3.5">
                <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-[#102A43]/70 dark:text-[#98C8F2]">
                  <span className="font-mono-num">
                    {res.current} / {res.target} {res.unit}
                  </span>
                  <span className="font-mono-num">{pct}%</span>
                </div>
                <div className="h-2 w-full border border-[#101820] bg-[#EFE9D5] dark:bg-[#0B1219]">
                  <div
                    className={`h-full transition-all duration-500 ${
                      res.unlocked ? 'bg-[#F4C542]' : 'bg-[#74ACDF]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
