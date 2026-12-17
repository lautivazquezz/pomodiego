import { FocusSession, Settings, Task, TaskTag } from '../types';
import { MetaStats } from './storage';

export function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDurationShort(totalSeconds: number): string {
  const mins = Math.round(totalSeconds / 60);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface DayStat {
  dateKey: string;
  label: string;
  fullLabel: string;
  minutes: number;
  goals: number;
  conceded: number;
  isToday: boolean;
}

export interface HourStat {
  hour: number;
  label: string;
  minutes: number;
  goals: number;
}

export interface CareerStats {
  // Match of Today
  todayGoals: number;
  todayConceded: number;
  todaySeconds: number;
  todayTasksCompleted: number;

  // Career Totals
  totalGoals: number;
  totalAssists: number;
  matchesPlayed: number; // active days
  totalSeconds: number;
  totalMinutes: number;
  totalHours: number;
  goalsConceded: number;
  currentStreak: number;
  bestStreak: number;
  titlesWon: number; // days meeting dailyGoalTarget
  maxConsecutiveTitles: number;
  hatTricks: number;
  maxGoalsInOneDay: number;
  studiedOnSunday: boolean;
  recoveredAfterSevenDays: boolean;

  // Player Card RPG Progression
  xp: number;
  level: number;
  xpInLevel: number;
  xpForNextLevel: number;
  ovr: number; // 0-99
  attributes: {
    foco: number;
    constancia: number;
    definicion: number;
    resistencia: number;
    tactica: number;
    mistica: number;
  };

  // Charts
  todayByHour: HourStat[];
  last7Days: DayStat[];
  last30Days: DayStat[];
  weekSeconds: number;
  weekGoals: number;
  byTag: { tag: TaskTag; minutes: number; goals: number; percent: number }[];
}

const WEEKDAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function computeCareerStats(
  sessions: FocusSession[],
  tasks: Task[],
  settings: Settings,
  meta: MetaStats
): CareerStats {
  const now = new Date();
  const todayKey = getLocalDateKey(now);

  const byDay = new Map<
    string,
    { seconds: number; goals: number; conceded: number; hasSunday: boolean }
  >();
  const tagStats = new Map<TaskTag, { seconds: number; goals: number }>();
  const todayHours = new Map<number, { seconds: number; goals: number }>();

  let totalGoals = 0;
  let totalSeconds = 0;
  let goalsConceded = 0;
  let studiedOnSunday = false;

  for (const s of sessions) {
    const d = new Date(s.completedAt);
    const key = getLocalDateKey(d);
    const prev = byDay.get(key) || {
      seconds: 0,
      goals: 0,
      conceded: 0,
      hasSunday: d.getDay() === 0,
    };

    if (s.abandoned) {
      goalsConceded += 1;
      byDay.set(key, { ...prev, conceded: prev.conceded + 1 });
      continue;
    }

    const goals = s.goalsAwarded ?? 1;
    totalGoals += goals;
    totalSeconds += s.durationSeconds;
    if (d.getDay() === 0) studiedOnSunday = true;

    byDay.set(key, {
      seconds: prev.seconds + s.durationSeconds,
      goals: prev.goals + goals,
      conceded: prev.conceded,
      hasSunday: prev.hasSunday || d.getDay() === 0,
    });

    const tPrev = tagStats.get(s.tag) || { seconds: 0, goals: 0 };
    tagStats.set(s.tag, {
      seconds: tPrev.seconds + s.durationSeconds,
      goals: tPrev.goals + goals,
    });

    if (key === todayKey) {
      const h = d.getHours();
      const hPrev = todayHours.get(h) || { seconds: 0, goals: 0 };
      todayHours.set(h, {
        seconds: hPrev.seconds + s.durationSeconds,
        goals: hPrev.goals + goals,
      });
    }
  }

  const todayData = byDay.get(todayKey) || {
    seconds: 0,
    goals: 0,
    conceded: 0,
    hasSunday: false,
  };

  // Completed tasks = Assists
  const totalAssists = tasks.filter((t) => t.completed).length;
  const todayTasksCompleted = tasks.filter((t) => {
    if (!t.completed) return false;
    if (!t.completedAt) return true; // legacy tasks without completedAt count towards today if needed
    return getLocalDateKey(new Date(t.completedAt)) === todayKey;
  }).length;

  // Active days with at least 1 goal or focus time
  const activeDayKeys = Array.from(byDay.entries())
    .filter(([, v]) => v.goals > 0 || v.seconds > 0)
    .map(([k]) => k)
    .sort();

  const matchesPlayed = activeDayKeys.length;

  // Max goals in one day & Titles won
  let maxGoalsInOneDay = 0;
  let titlesWon = 0;
  const titleDayKeys: string[] = [];

  for (const [key, val] of byDay.entries()) {
    if (val.goals > maxGoalsInOneDay) maxGoalsInOneDay = val.goals;
    if (val.goals >= settings.dailyGoalTarget) {
      titlesWon += 1;
      titleDayKeys.push(key);
    }
  }

  // Max consecutive title days
  titleDayKeys.sort();
  let maxConsecutiveTitles = 0;
  let titleRun = 0;
  let prevTitleDate: Date | null = null;
  for (const key of titleDayKeys) {
    const [y, m, d] = key.split('-').map(Number);
    const cur = new Date(y, m - 1, d);
    if (prevTitleDate) {
      const diff = Math.round((cur.getTime() - prevTitleDate.getTime()) / 86400000);
      titleRun = diff === 1 ? titleRun + 1 : 1;
    } else {
      titleRun = 1;
    }
    if (titleRun > maxConsecutiveTitles) maxConsecutiveTitles = titleRun;
    prevTitleDate = cur;
  }

  // Current streak (invicto)
  const activeSet = new Set(activeDayKeys);
  let currentStreak = 0;
  const cursor = new Date(now);
  if (!activeSet.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeSet.has(getLocalDateKey(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Best streak & recovery after 7+ days gap
  let bestStreak = 0;
  let run = 0;
  let prevDate: Date | null = null;
  let recoveredAfterSevenDays = false;

  for (const key of activeDayKeys) {
    const [y, m, d] = key.split('-').map(Number);
    const cur = new Date(y, m - 1, d);
    if (prevDate) {
      const diff = Math.round((cur.getTime() - prevDate.getTime()) / 86400000);
      if (diff >= 7) recoveredAfterSevenDays = true;
      run = diff === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prevDate = cur;
  }

  // Build Last 7 days
  const last7Days: DayStat[] = [];
  let weekSeconds = 0;
  let weekGoals = 0;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = getLocalDateKey(d);
    const data = byDay.get(key) || { seconds: 0, goals: 0, conceded: 0, hasSunday: false };
    weekSeconds += data.seconds;
    weekGoals += data.goals;
    last7Days.push({
      dateKey: key,
      label: WEEKDAY_SHORT[d.getDay()],
      fullLabel: d.toLocaleDateString('es-AR', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
      }),
      minutes: Math.round(data.seconds / 60),
      goals: data.goals,
      conceded: data.conceded,
      isToday: i === 0,
    });
  }

  // Build Last 30 days
  const last30Days: DayStat[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = getLocalDateKey(d);
    const data = byDay.get(key) || { seconds: 0, goals: 0, conceded: 0, hasSunday: false };
    last30Days.push({
      dateKey: key,
      label: String(d.getDate()),
      fullLabel: d.toLocaleDateString('es-AR', {
        day: 'numeric',
        month: 'short',
      }),
      minutes: Math.round(data.seconds / 60),
      goals: data.goals,
      conceded: data.conceded,
      isToday: i === 0,
    });
  }

  // Today by hour (grouped into 8 blocks of 3 hours for clean retro display)
  const todayByHour: HourStat[] = [];
  for (let h = 0; h < 24; h += 3) {
    let sec = 0;
    let g = 0;
    for (let j = h; j < h + 3; j++) {
      const entry = todayHours.get(j);
      if (entry) {
        sec += entry.seconds;
        g += entry.goals;
      }
    }
    todayByHour.push({
      hour: h,
      label: `${String(h).padStart(2, '0')}h`,
      minutes: Math.round(sec / 60),
      goals: g,
    });
  }

  // Tag breakdown
  const tags: TaskTag[] = ['Trabajo', 'Estudio', 'Código', 'Personal'];
  const byTag = tags
    .map((tag) => {
      const st = tagStats.get(tag) || { seconds: 0, goals: 0 };
      return {
        tag,
        minutes: Math.round(st.seconds / 60),
        goals: st.goals,
        percent: totalSeconds > 0 ? Math.round((st.seconds / totalSeconds) * 100) : 0,
      };
    })
    .filter((t) => t.minutes > 0 || t.goals > 0)
    .sort((a, b) => b.minutes - a.minutes);

  // RPG XP / Level / OVR (100% derived from real user stats, starts honest at debut rating)
  const totalMinutes = Math.round(totalSeconds / 60);
  const totalHours = totalSeconds / 3600;
  const xp =
    totalGoals * 100 +
    totalAssists * 45 +
    meta.hatTricks * 150 +
    titlesWon * 120 +
    currentStreak * 30;
  const xpPerLevel = 400;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const xpInLevel = xp % xpPerLevel;
  const xpForNextLevel = xpPerLevel;

  const clamp99 = (v: number) => Math.max(0, Math.min(99, Math.round(v)));
  const hasAnyActivity = totalGoals > 0 || totalAssists > 0 || totalMinutes > 0;

  const foco = hasAnyActivity ? clamp99(55 + Math.min(44, totalMinutes / 18)) : 0;
  const constancia = hasAnyActivity
    ? clamp99(50 + Math.min(49, bestStreak * 4 + matchesPlayed * 1.5))
    : 0;
  const definicion = hasAnyActivity
    ? clamp99(
        55 +
          Math.min(44, totalGoals * 1.4 - goalsConceded * 1.5 + meta.hatTricks * 4)
      )
    : 0;
  const resistencia = hasAnyActivity
    ? clamp99(52 + Math.min(47, maxGoalsInOneDay * 5 + totalHours * 0.8))
    : 0;
  const tactica = hasAnyActivity
    ? clamp99(52 + Math.min(47, totalAssists * 3.5 + titlesWon * 4))
    : 0;
  const mistica = hasAnyActivity
    ? clamp99(58 + Math.min(41, meta.hatTricks * 7 + titlesWon * 5 + (studiedOnSunday ? 6 : 0)))
    : 0;

  const ovr = hasAnyActivity
    ? clamp99((foco + constancia + definicion + resistencia + tactica + mistica) / 6)
    : 0;

  return {
    todayGoals: todayData.goals,
    todayConceded: todayData.conceded,
    todaySeconds: todayData.seconds,
    todayTasksCompleted,
    totalGoals,
    totalAssists,
    matchesPlayed,
    totalSeconds,
    totalMinutes,
    totalHours,
    goalsConceded,
    currentStreak,
    bestStreak,
    titlesWon,
    maxConsecutiveTitles,
    hatTricks: meta.hatTricks,
    maxGoalsInOneDay,
    studiedOnSunday,
    recoveredAfterSevenDays,
    xp,
    level,
    xpInLevel,
    xpForNextLevel,
    ovr,
    attributes: { foco, constancia, definicion, resistencia, tactica, mistica },
    todayByHour,
    last7Days,
    last30Days,
    weekSeconds,
    weekGoals,
    byTag,
  };
}
