export type TimerMode = 'pomodoro' | 'flowtime';
export type SessionPhase = 'focus' | 'shortBreak' | 'longBreak';
export type ThemeMode = 'light' | 'dark';
export type TaskTag = 'Trabajo' | 'Estudio' | 'Código' | 'Personal';
export type AnimationIntensity = 'full' | 'subtle' | 'none';
export type PlayerPosition =
  | 'ENGANCHE'
  | 'DELANTERO'
  | 'MEDIOCAMPISTA'
  | 'DEFENSOR'
  | 'ARQUERO';

export type AmbientTrackId =
  | 'stadium'
  | 'crowd'
  | 'rain'
  | 'radio'
  | 'locker'
  | 'lofi';

export type GoalTypeId =
  | 'free_kick'
  | 'bicycle'
  | 'header'
  | 'backheel'
  | 'midfield'
  | 'absurd_bounce'
  | 'dribble_keeper'
  | 'own_goal';

export interface Task {
  id: string;
  title: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  completed: boolean;
  completedAt?: string;
  tag: TaskTag;
  createdAt: string;
}

export interface FocusSession {
  id: string;
  taskId: string | null;
  taskTitle: string;
  tag: TaskTag;
  mode: TimerMode;
  durationSeconds: number;
  completedAt: string; // ISO date string
  goalsAwarded?: number; // defaults to 1 for legacy sessions
  goalType?: GoalTypeId;
  abandoned?: boolean; // true = gol inglés recibido
  runId?: string; // prevents duplicate goal awards
}

export interface PersistedTimerState {
  runId: string;
  mode: TimerMode;
  phase: SessionPhase;
  isRunning: boolean;
  secondsLeft: number;
  totalPhaseSeconds: number;
  flowElapsedSeconds: number;
  flowGoalsAwardedInRun: number;
  cycleCount: number;
  consecutiveFocusCount: number;
  lastUpdatedAt: number; // Date.now()
  hasStartedCurrentFocus: boolean;
}

export interface Settings {
  // Player identity
  playerName: string;
  playerOrigin: string;
  playerPosition: PlayerPosition;
  jerseyNumber: number;
  dailyGoalTarget: number;
  flowGoalMinutes: number;

  // Timer settings (preserved from PomoFlow)
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  flowBreakPercent: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;

  // Audio & Experience
  soundEnabled: boolean;
  silentMode: boolean;
  notificationVolume: number; // 0 to 1
  browserNotifications: boolean;
  celebrationsEnabled: boolean;
  penaltiesEnabled: boolean;
  animationIntensity: AnimationIntensity;
  minimalFocusMode: boolean;
  theme: ThemeMode;
}

export interface GoalCelebration {
  goalType: GoalTypeId;
  goalName: string;
  commentary: string;
  isHatTrick: boolean;
  isOwnGoalByEngland: boolean;
  isAgainstArgentina?: boolean; // true when England scores on abandon
}

export const TAG_STYLES: Record<
  TaskTag,
  { badge: string; dot: string; bar: string; hex: string }
> = {
  Trabajo: {
    badge:
      'bg-[#74ACDF]/20 text-[#102A43] dark:text-[#98C8F2] border-[#102A43] dark:border-[#74ACDF]/60',
    dot: 'bg-[#74ACDF]',
    bar: 'bg-[#74ACDF]',
    hex: '#74ACDF',
  },
  Estudio: {
    badge:
      'bg-[#F4C542]/25 text-[#102A43] dark:text-[#F4C542] border-[#102A43] dark:border-[#F4C542]/60',
    dot: 'bg-[#F4C542]',
    bar: 'bg-[#F4C542]',
    hex: '#F4C542',
  },
  Código: {
    badge:
      'bg-[#438B45]/20 text-[#102A43] dark:text-[#7ED180] border-[#102A43] dark:border-[#438B45]/70',
    dot: 'bg-[#438B45]',
    bar: 'bg-[#438B45]',
    hex: '#438B45',
  },
  Personal: {
    badge:
      'bg-[#D63031]/15 text-[#102A43] dark:text-[#FF8585] border-[#102A43] dark:border-[#D63031]/60',
    dot: 'bg-[#D63031]',
    bar: 'bg-[#D63031]',
    hex: '#D63031',
  },
};
