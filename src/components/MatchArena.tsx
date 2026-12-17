import React from 'react';
import { Play, Pause, RotateCcw, SkipForward, Coffee, AlertTriangle } from 'lucide-react';
import {
  GoalCelebration,
  SessionPhase,
  Settings,
  TAG_STYLES,
  Task,
  TimerMode,
} from '../types';
import { formatClock, formatDurationShort } from '../utils/stats';
import {
  PixelBall,
  PixelFlagArgentina,
  PixelFlagEngland,
  PixelJersey,
  PixelMate,
} from './PixelIcons';
import { MatchPitch } from './MatchPitch';

interface MatchArenaProps {
  mode: TimerMode;
  phase: SessionPhase;
  isRunning: boolean;
  secondsLeft: number;
  totalPhaseSeconds: number;
  flowElapsedSeconds: number;
  hasStartedCurrentFocus: boolean;
  consecutiveFocusCount: number;
  todayGoals: number;
  todayConceded: number;
  todaySeconds: number;
  commentary: string;
  celebration: GoalCelebration | null;
  allTasksDoneToday: boolean;
  settings: Settings;
  activeTask: Task | null;
  onModeChange: (mode: TimerMode) => void;
  onPhaseChange: (phase: SessionPhase) => void;
  onToggleRun: () => void;
  onResetOrAbandon: () => void;
  onSkip: () => void;
  onTakeFlowBreak: () => void;
  onDismissCelebration: () => void;
}

export const MatchArena: React.FC<MatchArenaProps> = ({
  mode,
  phase,
  isRunning,
  secondsLeft,
  totalPhaseSeconds,
  flowElapsedSeconds,
  hasStartedCurrentFocus,
  consecutiveFocusCount,
  todayGoals,
  todayConceded,
  todaySeconds,
  commentary,
  celebration,
  allTasksDoneToday,
  settings,
  activeTask,
  onModeChange,
  onPhaseChange,
  onToggleRun,
  onResetOrAbandon,
  onSkip,
  onTakeFlowBreak,
  onDismissCelebration,
}) => {
  const isFlowFocus = mode === 'flowtime' && phase === 'focus';
  const displayTime = isFlowFocus ? formatClock(flowElapsedSeconds) : formatClock(secondsLeft);

  // Progress 0..1 for pitch play animation
  const flowBlockSec = Math.max(60, settings.flowGoalMinutes * 60);
  const progress = (() => {
    if (isFlowFocus) {
      return (flowElapsedSeconds % flowBlockSec) / flowBlockSec;
    }
    if (totalPhaseSeconds <= 0) return 0;
    return Math.min(1, Math.max(0, (totalPhaseSeconds - secondsLeft) / totalPhaseSeconds));
  })();

  const earnedBreakMinutes = Math.max(
    1,
    Math.round(((flowElapsedSeconds * settings.flowBreakPercent) / 100) / 60)
  );

  // Match status badge
  const matchStatus = (() => {
    if (celebration) return celebration.isAgainstArgentina ? 'GOL RIVAL' : '¡GOOOOOOL!';
    if (phase === 'shortBreak' || phase === 'longBreak') return 'ENTRETIEMPO • MATE';
    if (isRunning) {
      if (todayGoals - todayConceded >= 4) return 'EN JUEGO • GOLEADA';
      return 'EN JUEGO • ESTADIO AZTECA';
    }
    if (hasStartedCurrentFocus) return 'DEMORADO • EN PAUSA';
    if (allTasksDoneToday) return 'FINAL • ¡CAMPEÓN!';
    return 'PREVIA • LISTO PARA SALIR';
  })();

  const isAbandonRisk =
    phase === 'focus' &&
    hasStartedCurrentFocus &&
    settings.penaltiesEnabled &&
    ((mode === 'pomodoro' && totalPhaseSeconds - secondsLeft >= 15) ||
      (mode === 'flowtime' && flowElapsedSeconds >= 15 && flowElapsedSeconds < flowBlockSec));

  const hatTrickProgress = consecutiveFocusCount % 3;

  return (
    <section className="retro-card overflow-hidden">
      {/* 1. RETRO 80s TV SCOREBOARD */}
      <div className="crt-scanlines border-b-3 border-[#101820] bg-[#102A43] px-3 py-3 text-[#F8F5E9] sm:px-5">
        {/* Top Broadcast Bar */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2.5 w-2.5 border border-[#101820] ${
                isRunning
                  ? 'bg-[#D63031] animate-pulse'
                  : phase !== 'focus'
                  ? 'bg-[#438B45]'
                  : 'bg-[#F4C542]'
              }`}
            />
            <span className="font-pixel-sub uppercase tracking-wider text-[#F4C542]">
              {matchStatus}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-semibold text-[#98C8F2]">
            <span>
              HOY: <strong className="font-mono-num text-[#F8F5E9]">{formatDurationShort(todaySeconds)}</strong>
            </span>
            <span>
              META: <strong className="font-mono-num text-[#F4C542]">{todayGoals}/{settings.dailyGoalTarget}</strong>
            </span>
          </div>
        </div>

        {/* Main ARG vs ENG Scoreline */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-2 border-[#74ACDF]/40 bg-[#101820] px-2.5 py-2.5 sm:px-4">
          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <span className="font-pixel hidden text-xs text-[#74ACDF] sm:inline">ARGENTINA</span>
            <span className="font-pixel text-[11px] text-[#74ACDF] sm:hidden">ARG</span>
            <PixelFlagArgentina className="h-5 w-8 sm:h-6 sm:w-9" />
          </div>

          <div className="flex items-center gap-2 border-x-2 border-[#243B55] px-3 sm:gap-3 sm:px-5">
            <span className="font-pixel text-xl text-[#F4C542] sm:text-2xl">{todayGoals}</span>
            <span className="font-pixel text-xs text-[#74ACDF]/70">-</span>
            <span className="font-pixel text-xl text-[#F8F5E9] sm:text-2xl">{todayConceded}</span>
          </div>

          <div className="flex items-center justify-start gap-2 sm:gap-3">
            <PixelFlagEngland className="h-5 w-8 sm:h-6 sm:w-9" />
            <span className="font-pixel hidden text-xs text-[#F8F5E9] sm:inline">INGLATERRA</span>
            <span className="font-pixel text-[11px] text-[#F8F5E9] sm:hidden">ING</span>
          </div>
        </div>

        {/* Argentine Commentary Ticker */}
        <div className="mt-2.5 flex items-center gap-2 border-l-4 border-[#F4C542] bg-[#0B1B2B] px-3 py-1.5">
          <span className="font-pixel-sub shrink-0 bg-[#F4C542] px-1.5 py-0.5 text-[9px] font-bold text-[#101820]">
            RELATO
          </span>
          <p className="truncate text-xs font-medium text-[#F8F5E9]/95" title={commentary}>
            “{commentary}”
          </p>
        </div>
      </div>

      {/* 2. THE PROTAGONIST: 16-BIT ANIMATED PITCH */}
      <div className="p-3 sm:p-4">
        <MatchPitch
          mode={mode}
          phase={phase}
          isRunning={isRunning}
          progress={progress}
          hasStartedCurrentFocus={hasStartedCurrentFocus}
          celebration={celebration}
          allTasksDoneToday={allTasksDoneToday}
          theme={settings.theme}
          animationIntensity={settings.animationIntensity}
          minimalFocusMode={settings.minimalFocusMode}
          playerJersey={settings.jerseyNumber}
          onDismissCelebration={onDismissCelebration}
        />

        {/* 3. STADIUM ELECTRONIC CLOCK & ARCADE CONTROLS */}
        <div className="mt-3.5 border-3 border-[#102A43] bg-[#101820] p-3.5 text-[#F8F5E9] dark:border-[#243B55] sm:p-4">
          {/* Mode + Phase row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#243B55] pb-3">
            {/* Pomodoro / Flowtime switch */}
            <div className="inline-flex border-2 border-[#243B55] bg-[#0B1219] p-0.5">
              <button
                type="button"
                onClick={() => onModeChange('pomodoro')}
                className={`font-pixel-sub px-2.5 py-1 text-[11px] font-bold uppercase transition ${
                  mode === 'pomodoro'
                    ? 'bg-[#74ACDF] text-[#101820]'
                    : 'text-[#98C8F2]/75 hover:text-[#F8F5E9]'
                }`}
              >
                Pomodoro
              </button>
              <button
                type="button"
                onClick={() => onModeChange('flowtime')}
                className={`font-pixel-sub px-2.5 py-1 text-[11px] font-bold uppercase transition ${
                  mode === 'flowtime'
                    ? 'bg-[#F4C542] text-[#101820]'
                    : 'text-[#98C8F2]/75 hover:text-[#F8F5E9]'
                }`}
              >
                Flowtime
              </button>
            </div>

            {/* Phase Selector */}
            {mode === 'pomodoro' ? (
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'focus', label: 'Foco' },
                    { id: 'shortBreak', label: 'Corto' },
                    { id: 'longBreak', label: 'Largo' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onPhaseChange(tab.id)}
                    className={`font-pixel-sub border px-2 py-1 text-[10px] font-bold uppercase transition ${
                      phase === tab.id
                        ? tab.id === 'focus'
                          ? 'border-[#74ACDF] bg-[#74ACDF]/20 text-[#74ACDF]'
                          : 'border-[#438B45] bg-[#438B45]/25 text-[#7ED180]'
                        : 'border-transparent text-[#94A3B8] hover:border-[#243B55] hover:text-[#F8F5E9]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[11px] text-[#F4C542]">
                <span className="font-pixel-sub">
                  1 GOL CADA {settings.flowGoalMinutes}M
                </span>
                {phase === 'focus' && flowElapsedSeconds >= 60 && (
                  <span className="border border-[#438B45] bg-[#438B45]/25 px-2 py-0.5 font-mono-num text-[10px] text-[#7ED180]">
                    Mate: +{earnedBreakMinutes}m
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Giant Stadium LED Clock + Active Task + Hat-Trick Meter */}
          <div className="my-3.5 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="text-center sm:text-left">
              <div
                className={`font-pixel text-4xl tracking-wider sm:text-5xl ${
                  phase === 'focus'
                    ? 'text-[#F4C542] drop-shadow-[0_0_10px_rgba(244,197,66,0.28)]'
                    : 'text-[#7ED180] drop-shadow-[0_0_10px_rgba(67,139,69,0.3)]'
                }`}
              >
                {displayTime}
              </div>

              {/* Hat-trick streak indicator */}
              <div className="mt-2 flex items-center justify-center gap-2 sm:justify-start">
                <span className="font-pixel-sub text-[10px] uppercase text-[#98C8F2]">
                  Hat-Trick:
                </span>
                <div className="flex items-center gap-1" title="3 sesiones consecutivas = Hat-Trick">
                  {[0, 1, 2].map((idx) => (
                    <PixelBall
                      key={idx}
                      dimmed={idx >= hatTrickProgress}
                      className="h-3.5 w-3.5"
                    />
                  ))}
                </div>
                <span className="text-[10px] text-[#94A3B8]">
                  ({hatTrickProgress}/3)
                </span>
              </div>
            </div>

            {/* Active Task ("En cancha") */}
            <div className="w-full sm:max-w-[235px]">
              {activeTask ? (
                <div className="border-2 border-[#74ACDF]/50 bg-[#152232] px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel-sub flex items-center gap-1 text-[9px] font-bold uppercase text-[#74ACDF]">
                      <PixelJersey number={settings.jerseyNumber} className="h-4 w-4" />
                      En cancha
                    </span>
                    <span className="font-mono-num text-[11px] font-bold text-[#F4C542]">
                      {activeTask.completedPomodoros}/{activeTask.estimatedPomodoros}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-semibold text-[#F8F5E9]" title={activeTask.title}>
                    {activeTask.title}
                  </p>
                  <span
                    className={`mt-1 inline-block border px-1.5 py-0.5 text-[9px] font-bold ${TAG_STYLES[activeTask.tag].badge}`}
                  >
                    {activeTask.tag}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 border-2 border-dashed border-[#243B55] px-3 py-2.5 text-[11px] text-[#94A3B8]">
                  <PixelMate className="h-5 w-5 shrink-0" />
                  <span>Elegí una tarea del plantel para mandarla a la cancha.</span>
                </div>
              )}
            </div>
          </div>

          {/* Arcade Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-[#243B55] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleRun}
                className={`arcade-btn font-pixel flex items-center gap-2 px-5 py-3 text-xs uppercase ${
                  isRunning
                    ? 'bg-[#F4C542] text-[#101820]'
                    : phase === 'focus'
                    ? 'bg-[#74ACDF] text-[#101820]'
                    : 'bg-[#438B45] text-[#F8F5E9]'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Pausar
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    {hasStartedCurrentFocus && phase === 'focus'
                      ? 'Seguir'
                      : phase === 'focus'
                      ? 'Jugar'
                      : 'Descansar'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onResetOrAbandon}
                title={
                  isAbandonRisk
                    ? 'Abandonar esta jugada cuenta como gol inglés (se puede desactivar en Ajustes)'
                    : 'Reiniciar temporizador (R)'
                }
                className={`arcade-btn font-pixel-sub flex items-center gap-1.5 px-3 py-2.5 text-[11px] font-bold uppercase ${
                  isAbandonRisk
                    ? 'bg-[#D63031] text-[#F8F5E9]'
                    : 'bg-[#1D2F45] text-[#F8F5E9]'
                }`}
              >
                {isAbandonRisk ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Abandonar
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reiniciar
                  </>
                )}
              </button>

              {isFlowFocus ? (
                <button
                  type="button"
                  onClick={onTakeFlowBreak}
                  disabled={flowElapsedSeconds < 10}
                  title="Cerrar bloque Flowtime y tomar descanso proporcional"
                  className="arcade-btn font-pixel-sub flex items-center gap-1.5 bg-[#438B45] px-3 py-2.5 text-[11px] font-bold uppercase text-[#F8F5E9]"
                >
                  <Coffee className="h-3.5 w-3.5" />
                  Tomar mate
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSkip}
                  title="Saltar a la siguiente fase (sin sumar goles)"
                  className="arcade-btn font-pixel-sub flex items-center gap-1.5 bg-[#1D2F45] px-3 py-2.5 text-[11px] font-bold uppercase text-[#98C8F2]"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  Saltar
                </button>
              )}
            </div>

            <span className="hidden text-[10px] text-[#94A3B8] xl:inline">
              <kbd className="border border-[#243B55] bg-[#152232] px-1.5 py-0.5 font-mono text-[10px] text-[#F4C542]">
                Espacio
              </kbd>{' '}
              jugar/pausar ·{' '}
              <kbd className="border border-[#243B55] bg-[#152232] px-1.5 py-0.5 font-mono text-[10px] text-[#F4C542]">
                R
              </kbd>{' '}
              reiniciar
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
