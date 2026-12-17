import { FocusSession, PersistedTimerState, Settings, Task } from '../types';

// Preserves original PomoFlow keys so existing user data is never lost
const KEYS = {
  TASKS: 'pomoflow_tasks_v1',
  SESSIONS: 'pomoflow_sessions_v1',
  SETTINGS: 'pomoflow_settings_v1',
  ACTIVE_TASK: 'pomoflow_active_task_v1',
  TIMER_STATE: 'pomodiego_timer_state_v1',
  CREDITED_RUNS: 'pomodiego_credited_runs_v1',
  META_STATS: 'pomodiego_meta_stats_v1',
};

export interface MetaStats {
  hatTricks: number;
  allTasksCompletedDays: string[]; // YYYY-MM-DD dates where user cleared all daily tasks
  unlockedAchievements: string[];
}

export const DEFAULT_META_STATS: MetaStats = {
  hatTricks: 0,
  allTasksCompletedDays: [],
  unlockedAchievements: [],
};

export const DEFAULT_SETTINGS: Settings = {
  playerName: 'Lautaro',
  playerOrigin: 'Argentina',
  playerPosition: 'ENGANCHE',
  jerseyNumber: 10,
  dailyGoalTarget: 4,
  flowGoalMinutes: 25,
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  flowBreakPercent: 20,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
  silentMode: false,
  notificationVolume: 0.7,
  browserNotifications: false,
  celebrationsEnabled: true,
  penaltiesEnabled: true,
  animationIntensity: 'full',
  minimalFocusMode: false,
  theme: 'light',
};

const INITIAL_TASKS: Task[] = [
  {
    id: 'welcome-1',
    title: 'Repasar apuntes clave y armar el plan del día',
    estimatedPomodoros: 1,
    completedPomodoros: 0,
    completed: false,
    tag: 'Estudio',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'welcome-2',
    title: 'Bloque de Deep Work: encarar el tema más bravo',
    estimatedPomodoros: 3,
    completedPomodoros: 0,
    completed: false,
    tag: 'Código',
    createdAt: new Date().toISOString(),
  },
];

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(KEYS.TASKS);
    if (!raw) return INITIAL_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  } catch {
    // ignore quota errors
  }
}

export function loadSessions(): FocusSession[] {
  try {
    const raw = localStorage.getItem(KEYS.SESSIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: FocusSession[]): void {
  try {
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  } catch {
    // ignore
  }
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!raw) {
      return {
        ...DEFAULT_SETTINGS,
        animationIntensity: prefersReduced ? 'none' : 'full',
      };
    }
    return {
      ...DEFAULT_SETTINGS,
      ...JSON.parse(raw),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadActiveTaskId(): string | null {
  try {
    return localStorage.getItem(KEYS.ACTIVE_TASK);
  } catch {
    return null;
  }
}

export function saveActiveTaskId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(KEYS.ACTIVE_TASK, id);
    } else {
      localStorage.removeItem(KEYS.ACTIVE_TASK);
    }
  } catch {
    // ignore
  }
}

export function loadTimerState(): PersistedTimerState | null {
  try {
    const raw = localStorage.getItem(KEYS.TIMER_STATE);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedTimerState;
  } catch {
    return null;
  }
}

export function saveTimerState(state: PersistedTimerState): void {
  try {
    localStorage.setItem(KEYS.TIMER_STATE, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function loadCreditedRuns(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.CREDITED_RUNS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addCreditedRun(runId: string): void {
  try {
    const prev = loadCreditedRuns();
    if (prev.includes(runId)) return;
    const next = [...prev.slice(-120), runId];
    localStorage.setItem(KEYS.CREDITED_RUNS, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function hasCreditedRun(runId: string): boolean {
  return loadCreditedRuns().includes(runId);
}

export function loadMetaStats(): MetaStats {
  try {
    const raw = localStorage.getItem(KEYS.META_STATS);
    if (!raw) return DEFAULT_META_STATS;
    return { ...DEFAULT_META_STATS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_META_STATS;
  }
}

export function saveMetaStats(meta: MetaStats): void {
  try {
    localStorage.setItem(KEYS.META_STATS, JSON.stringify(meta));
  } catch {
    // ignore
  }
}
