import React, { useEffect, useRef, useState } from 'react';
import { FocusSession, Settings, TAG_STYLES } from '../types';
import { CareerStats as CareerStatsData, formatDurationShort } from '../utils/stats';
import { drawDiezPortraitToCanvas } from '../game/sprites';
import {
  PixelBall,
  PixelFlagArgentina,
  PixelNewspaper,
  PixelTrophy,
} from './PixelIcons';
import { GOAL_TYPES } from '../utils/commentary';

interface CareerStatsProps {
  stats: CareerStatsData;
  sessions: FocusSession[];
  settings: Settings;
  onOpenNewspaper: () => void;
}

const PlayerStickerCanvas: React.FC<{ hasTrophy: boolean }> = ({ hasTrophy }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    // Retro stadium portrait sky & pitch strip
    ctx.fillStyle = '#74ACDF';
    ctx.fillRect(0, 0, 84, 96);
    // Sunburst stripes
    ctx.fillStyle = '#92C1EA';
    ctx.fillRect(0, 0, 84, 18);
    ctx.fillRect(0, 36, 84, 16);
    // Grass base
    ctx.fillStyle = '#438B45';
    ctx.fillRect(0, 72, 84, 24);
    ctx.fillStyle = '#32733C';
    ctx.fillRect(0, 82, 84, 14);
    ctx.fillStyle = '#F8F5E9';
    ctx.fillRect(0, 72, 84, 2);

    drawDiezPortraitToCanvas(ctx, hasTrophy ? 'trophy' : 'celebrate_1', 14, 12, 4);
  }, [hasTrophy]);

  return (
    <canvas
      ref={ref}
      width={84}
      height={96}
      className="pixelated h-28 w-24 border-2 border-[#101820]"
    />
  );
};

export const CareerStats: React.FC<CareerStatsProps> = ({
  stats,
  sessions,
  settings,
  onOpenNewspaper,
}) => {
  const [chartRange, setChartRange] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const goalNameById = new Map(GOAL_TYPES.map((g) => [g.id, g.name]));
  const recentSessions = [...sessions].reverse().slice(0, 10);

  const xpPct = Math.min(100, Math.round((stats.xpInLevel / stats.xpForNextLevel) * 100));

  const chartData =
    chartRange === 'daily'
      ? stats.todayByHour.map((h) => ({
          key: String(h.hour),
          label: h.label,
          tooltip: `${h.label}-${String(h.hour + 3).padStart(2, '0')}h: ${h.minutes}m (${h.goals} goles)`,
          minutes: h.minutes,
          goals: h.goals,
          highlight: h.goals > 0,
        }))
      : chartRange === 'weekly'
      ? stats.last7Days.map((d) => ({
          key: d.dateKey,
          label: d.label,
          tooltip: `${d.fullLabel}: ${d.minutes}m (${d.goals} goles, ${d.conceded} en contra)`,
          minutes: d.minutes,
          goals: d.goals,
          highlight: d.isToday,
        }))
      : stats.last30Days.map((d) => ({
          key: d.dateKey,
          label: d.label,
          tooltip: `${d.fullLabel}: ${d.minutes}m (${d.goals} goles)`,
          minutes: d.minutes,
          goals: d.goals,
          highlight: d.isToday,
        }));

  const maxMinutes = Math.max(25, ...chartData.map((d) => d.minutes));

  const statTiles = [
    { label: 'Goles', sub: 'Pomodoros', value: String(stats.totalGoals), accent: 'text-[#438B45] dark:text-[#7ED180]' },
    { label: 'Asistencias', sub: 'Tareas hechas', value: String(stats.totalAssists), accent: 'text-[#102A43] dark:text-[#74ACDF]' },
    { label: 'Partidos', sub: 'Días activos', value: String(stats.matchesPlayed), accent: 'text-[#102A43] dark:text-[#F8F5E9]' },
    { label: 'Minutos', sub: 'Foco real', value: `${stats.totalMinutes}'`, accent: 'text-[#102A43] dark:text-[#F4C542]' },
    { label: 'En contra', sub: 'Abandonos', value: String(stats.goalsConceded), accent: 'text-[#D63031]' },
    { label: 'Invicto', sub: `Mejor: ${stats.bestStreak}d`, value: `${stats.currentStreak}d`, accent: 'text-[#438B45] dark:text-[#7ED180]' },
    { label: 'Títulos', sub: 'Metas diarias', value: String(stats.titlesWon), accent: 'text-[#C9961A] dark:text-[#F4C542]' },
    { label: 'Hat-Tricks', sub: '3 seguidos', value: String(stats.hatTricks), accent: 'text-[#102A43] dark:text-[#74ACDF]' },
  ];

  return (
    <div className="space-y-6">
      {/* TOP SECTION: COLLECTIBLE FIGURITA + CAREER SUMMARY */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Collectible Panini/86 Style Sticker Card */}
        <div className="lg:col-span-4">
          <div className="sticker-frame relative overflow-hidden bg-[#F8F5E9] p-4 text-[#102A43] dark:bg-[#152232] dark:text-[#F8F5E9]">
            {/* Top Album Foil Strip */}
            <div className="mb-3 flex items-center justify-between border-b-2 border-[#102A43] pb-2 dark:border-[#F4C542]/50">
              <div className="flex items-center gap-2">
                <PixelFlagArgentina className="h-4 w-6" />
                <span className="font-pixel-sub text-[10px] font-bold uppercase tracking-wider">
                  MÉXICO &apos;86 • FIGURITA
                </span>
              </div>
              <span className="font-pixel bg-[#102A43] px-2 py-0.5 text-[10px] text-[#F4C542] dark:bg-[#0B1219]">
                #{settings.jerseyNumber}
              </span>
            </div>

            {/* Portrait + OVR */}
            <div className="flex items-center gap-4">
              <PlayerStickerCanvas hasTrophy={stats.titlesWon > 0} />

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-pixel text-3xl text-[#102A43] dark:text-[#F4C542]">
                    {stats.ovr}
                  </span>
                  <span className="font-pixel-sub text-[10px] font-bold uppercase text-[#438B45] dark:text-[#7ED180]">
                    OVR
                  </span>
                </div>
                <p className="font-pixel mt-1 truncate text-xs uppercase text-[#102A43] dark:text-[#F8F5E9]">
                  {settings.playerName}
                </p>
                <p className="font-pixel-sub mt-0.5 text-[10px] font-bold uppercase text-[#4E8EC8] dark:text-[#74ACDF]">
                  {settings.playerPosition} · {settings.playerOrigin}
                </p>

                {/* Level & XP Bar */}
                <div className="mt-2.5">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-bold">
                    <span className="font-pixel-sub uppercase">Nivel {stats.level}</span>
                    <span className="font-mono-num text-[#102A43]/70 dark:text-[#98C8F2]">
                      {stats.xp} XP
                    </span>
                  </div>
                  <div className="h-2.5 w-full border-2 border-[#101820] bg-[#EFE9D5] dark:bg-[#0B1219]">
                    <div
                      className="h-full bg-[#438B45] transition-all duration-500"
                      style={{ width: `${xpPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 6 Retro Attributes Grid */}
            <div className="mt-4 grid grid-cols-3 gap-1.5 border-t-2 border-[#102A43]/25 pt-3 dark:border-[#74ACDF]/25">
              {[
                { k: 'FOC', v: stats.attributes.foco },
                { k: 'CON', v: stats.attributes.constancia },
                { k: 'DEF', v: stats.attributes.definicion },
                { k: 'RES', v: stats.attributes.resistencia },
                { k: 'TAC', v: stats.attributes.tactica },
                { k: 'MÍS', v: stats.attributes.mistica },
              ].map((attr) => (
                <div
                  key={attr.k}
                  className="flex items-center justify-between border border-[#102A43]/30 bg-[#EFE9D5] px-2 py-1 dark:border-[#243B55] dark:bg-[#0E1824]"
                >
                  <span className="font-pixel-sub text-[10px] font-bold text-[#102A43]/75 dark:text-[#98C8F2]">
                    {attr.k}
                  </span>
                  <span className="font-mono-num text-xs font-extrabold text-[#102A43] dark:text-[#F4C542]">
                    {attr.v}
                  </span>
                </div>
              ))}
            </div>

            {/* Action: Open Newspaper Cover */}
            <button
              type="button"
              onClick={onOpenNewspaper}
              className="arcade-btn font-pixel-sub mt-4 flex w-full items-center justify-center gap-2 bg-[#F4C542] px-3 py-2.5 text-xs font-bold uppercase text-[#101820]"
            >
              <PixelNewspaper className="h-4 w-4" />
              Portada El PomoDeportivo
            </button>
          </div>
        </div>

        {/* Career Numbers Grid */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-8">
          <div className="retro-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#102A43]/20 pb-3 dark:border-[#74ACDF]/20">
              <div className="flex items-center gap-2">
                <PixelTrophy className="h-5 w-5" />
                <div>
                  <h2 className="font-pixel text-xs uppercase text-[#102A43] dark:text-[#F8F5E9]">
                    Trayectoria Profesional
                  </h2>
                  <p className="text-xs text-[#102A43]/65 dark:text-[#98C8F2]">
                    Números oficiales de carrera — 100% estadísticas reales
                  </p>
                </div>
              </div>
              <span className="font-mono-num border-2 border-[#101820] bg-[#102A43] px-2.5 py-1 text-xs font-bold text-[#F4C542]">
                TOTAL: {formatDurationShort(stats.totalSeconds)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {statTiles.map((tile) => (
                <div key={tile.label} className="retro-inset p-3">
                  <p className="font-pixel-sub text-[10px] font-bold uppercase text-[#102A43]/70 dark:text-[#98C8F2]">
                    {tile.label}
                  </p>
                  <p className={`font-pixel mt-1.5 text-xl ${tile.accent}`}>{tile.value}</p>
                  <p className="mt-1 text-[10px] font-medium text-[#102A43]/55 dark:text-[#F8F5E9]/50">
                    {tile.sub}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Category breakdown */}
          <div className="retro-card p-5">
            <h3 className="font-pixel-sub mb-3 text-xs font-bold uppercase text-[#102A43] dark:text-[#F8F5E9]">
              Distribución táctica por categoría
            </h3>
            {stats.byTag.length === 0 ? (
              <p className="text-xs text-[#102A43]/60 dark:text-[#F8F5E9]/55">
                Todavía no hay minutos oficiales registrados. ¡Completá tu primer Pomodoro para estrenar la planilla!
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {stats.byTag.map((item) => (
                  <div key={item.tag} className="retro-inset p-2.5">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <span className={`h-2.5 w-2.5 border border-[#101820] ${TAG_STYLES[item.tag].dot}`} />
                        {item.tag}
                      </span>
                      <span className="font-mono-num text-[11px] text-[#102A43]/75 dark:text-[#98C8F2]">
                        {item.minutes}m · {item.goals} gol{item.goals === 1 ? '' : 'es'} ({item.percent}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full border border-[#101820] bg-[#F8F5E9] dark:bg-[#0B1219]">
                      <div
                        className={`h-full ${TAG_STYLES[item.tag].bar}`}
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PRODUCTIVITY CHART: DAILY / WEEKLY / MONTHLY */}
      <div className="retro-card p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#102A43]/20 pb-3 dark:border-[#74ACDF]/20">
          <div>
            <h3 className="font-pixel text-xs uppercase text-[#102A43] dark:text-[#F8F5E9]">
              Rendimiento en Cancha
            </h3>
            <p className="mt-0.5 text-xs text-[#102A43]/65 dark:text-[#98C8F2]">
              Minutos concentrados y goles anotados
            </p>
          </div>

          <div className="inline-flex border-2 border-[#101820] bg-[#102A43] p-0.5">
            {(
              [
                { id: 'daily', label: 'Diario' },
                { id: 'weekly', label: 'Semanal' },
                { id: 'monthly', label: 'Mensual' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChartRange(tab.id)}
                className={`font-pixel-sub px-3 py-1 text-[11px] font-bold uppercase transition ${
                  chartRange === tab.id
                    ? 'bg-[#F4C542] text-[#101820]'
                    : 'text-[#98C8F2] hover:text-[#F8F5E9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`flex h-52 items-end justify-between ${
            chartRange === 'monthly' ? 'gap-0.5 sm:gap-1' : 'gap-2 sm:gap-4'
          }`}
        >
          {chartData.map((bar, idx) => {
            const heightPct =
              bar.minutes > 0 ? Math.max(8, Math.round((bar.minutes / maxMinutes) * 100)) : 3;
            const showLabel =
              chartRange !== 'monthly' || idx % 5 === 0 || idx === chartData.length - 1;
            return (
              <div
                key={bar.key}
                title={bar.tooltip}
                className="group flex flex-1 flex-col items-center gap-1.5"
              >
                {chartRange !== 'monthly' && (
                  <span className="font-mono-num text-[10px] font-bold text-[#102A43]/70 dark:text-[#98C8F2]">
                    {bar.minutes > 0 ? `${bar.minutes}m` : '—'}
                  </span>
                )}
                <div className="flex h-36 w-full max-w-12 items-end justify-center border border-[#102A43]/25 bg-[#EFE9D5] p-0.5 dark:border-[#243B55] dark:bg-[#0B1219]">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full transition-all duration-300 ${
                      bar.minutes === 0
                        ? 'bg-[#102A43]/15 dark:bg-[#243B55]/60'
                        : bar.highlight
                        ? 'bg-[#F4C542] border border-[#101820]'
                        : 'bg-[#74ACDF] group-hover:bg-[#438B45]'
                    }`}
                  />
                </div>
                <span
                  className={`font-pixel-sub text-[10px] font-bold ${
                    bar.highlight
                      ? 'text-[#438B45] dark:text-[#F4C542]'
                      : 'text-[#102A43]/65 dark:text-[#94A3B8]'
                  }`}
                >
                  {showLabel ? bar.label : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* RECENT MATCH EVENTS / GOALS LOG */}
      <div className="retro-card p-5">
        <h3 className="font-pixel text-xs uppercase text-[#102A43] dark:text-[#F8F5E9]">
          Últimas Jugadas Registradas
        </h3>
        <p className="mb-4 mt-0.5 text-xs text-[#102A43]/65 dark:text-[#98C8F2]">
          Detalle de tus goles convertidos y goles en contra
        </p>

        {recentSessions.length === 0 ? (
          <div className="retro-inset py-8 text-center text-xs text-[#102A43]/60 dark:text-[#98C8F2]/65">
            Sin jugadas todavía. ¡Volvé a la cancha y convertí el primero!
          </div>
        ) : (
          <div className="divide-y-2 divide-[#102A43]/15 dark:divide-[#243B55]">
            {recentSessions.map((s) => {
              const date = new Date(s.completedAt);
              const timeStr = date.toLocaleTimeString('es-AR', {
                hour: '2-digit',
                minute: '2-digit',
              });
              const dateStr = date.toLocaleDateString('es-AR', {
                day: 'numeric',
                month: 'short',
              });
              const goalLabel = s.goalType ? goalNameById.get(s.goalType) : null;

              return (
                <div key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <PixelBall dimmed={Boolean(s.abandoned)} className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#102A43] dark:text-[#F8F5E9]">
                        {s.taskTitle}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#102A43]/65 dark:text-[#98C8F2]/75">
                        <span
                          className={`border px-1.5 py-0.2 text-[9px] font-bold ${TAG_STYLES[s.tag].badge}`}
                        >
                          {s.tag}
                        </span>
                        {s.abandoned ? (
                          <span className="font-bold text-[#D63031]">GOL INGLÉS (ABANDONO)</span>
                        ) : (
                          goalLabel && (
                            <span className="font-pixel-sub text-[10px] font-bold text-[#438B45] dark:text-[#7ED180]">
                              {goalLabel}
                            </span>
                          )
                        )}
                        <span>·</span>
                        <span>
                          {dateStr} {timeStr}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`font-mono-num shrink-0 border-2 border-[#101820] px-2 py-0.5 text-xs font-bold ${
                      s.abandoned
                        ? 'bg-[#D63031] text-[#F8F5E9]'
                        : 'bg-[#74ACDF] text-[#101820]'
                    }`}
                  >
                    {s.abandoned
                      ? 'ING +1'
                      : `+${Math.max(1, Math.round(s.durationSeconds / 60))}m`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
