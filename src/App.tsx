import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  EyeOff,
  Eye,
} from 'lucide-react';
import {
  AmbientTrackId,
  FocusSession,
  GoalCelebration,
  PersistedTimerState,
  SessionPhase,
  Settings,
  Task,
  TaskTag,
  TimerMode,
} from './types';
import {
  DEFAULT_META_STATS,
  MetaStats,
  addCreditedRun,
  hasCreditedRun,
  loadActiveTaskId,
  loadMetaStats,
  loadSessions,
  loadSettings,
  loadTasks,
  loadTimerState,
  saveActiveTaskId,
  saveMetaStats,
  saveSessions,
  saveSettings,
  saveTasks,
  saveTimerState,
} from './utils/storage';
import {
  ambientEngine,
  playConcededSound,
  playGoalFanfare,
  playNetHit,
  playWhistle,
} from './utils/audio';
import { computeCareerStats, formatClock, getLocalDateKey } from './utils/stats';
import { pickCommentary, pickRandomGoalType } from './utils/commentary';
import { ACHIEVEMENTS } from './utils/achievements';
import { MatchArena } from './components/MatchArena';
import { SquadTasks } from './components/SquadTasks';
import { StadiumAudioMixer, AmbientState } from './components/StadiumAudioMixer';
import { CareerStats } from './components/CareerStats';
import { TrophyCabinet } from './components/TrophyCabinet';
import { NewspaperModal } from './components/NewspaperModal';
import { SettingsModal } from './components/SettingsModal';
import {
  PixelBall,
  PixelFlagArgentina,
  PixelNewspaper,
  PixelTrophy,
} from './components/PixelIcons';

type AppTab = 'match' | 'career' | 'trophy';

function createInitialTimer(settings: Settings): PersistedTimerState {
  const saved = loadTimerState();
  const focusSec = settings.focusMinutes * 60;
  if (!saved) {
    return {
      runId: crypto.randomUUID(),
      mode: 'pomodoro',
      phase: 'focus',
      isRunning: false,
      secondsLeft: focusSec,
      totalPhaseSeconds: focusSec,
      flowElapsedSeconds: 0,
      flowGoalsAwardedInRun: 0,
      cycleCount: 0,
      consecutiveFocusCount: 0,
      lastUpdatedAt: Date.now(),
      hasStartedCurrentFocus: false,
    };
  }

  // Reconcile elapsed time if user reloaded while timer was running
  if (saved.isRunning) {
    const elapsedSec = Math.max(0, Math.floor((Date.now() - saved.lastUpdatedAt) / 1000));
    if (saved.mode === 'flowtime' && saved.phase === 'focus') {
      return {
        ...saved,
        flowElapsedSeconds: saved.flowElapsedSeconds + elapsedSec,
        lastUpdatedAt: Date.now(),
      };
    }
    const remaining = Math.max(0, saved.secondsLeft - elapsedSec);
    return {
      ...saved,
      secondsLeft: remaining,
      isRunning: remaining > 0,
      lastUpdatedAt: Date.now(),
    };
  }

  return saved;
}

export const App: React.FC = () => {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [sessions, setSessions] = useState<FocusSession[]>(() => loadSessions());
  const [meta, setMeta] = useState<MetaStats>(() => loadMetaStats());
  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => {
    const saved = loadActiveTaskId();
    const initialTasks = loadTasks();
    if (saved && initialTasks.some((t) => t.id === saved && !t.completed)) {
      return saved;
    }
    return initialTasks.find((t) => !t.completed)?.id ?? null;
  });

  const [tab, setTab] = useState<AppTab>('match');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newspaperOpen, setNewspaperOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [commentary, setCommentary] = useState<string>(() => pickCommentary('idle'));
  const [celebration, setCelebration] = useState<GoalCelebration | null>(null);

  // Timer state restored safely from localStorage
  const initialTimer = useMemo(() => createInitialTimer(loadSettings()), []);
  const [runId, setRunId] = useState<string>(initialTimer.runId);
  const [mode, setMode] = useState<TimerMode>(initialTimer.mode);
  const [phase, setPhase] = useState<SessionPhase>(initialTimer.phase);
  const [isRunning, setIsRunning] = useState<boolean>(initialTimer.isRunning);
  const [secondsLeft, setSecondsLeft] = useState<number>(initialTimer.secondsLeft);
  const [totalPhaseSeconds, setTotalPhaseSeconds] = useState<number>(
    initialTimer.totalPhaseSeconds
  );
  const [flowElapsedSeconds, setFlowElapsedSeconds] = useState<number>(
    initialTimer.flowElapsedSeconds
  );
  const [flowGoalsAwardedInRun, setFlowGoalsAwardedInRun] = useState<number>(
    initialTimer.flowGoalsAwardedInRun
  );
  const [cycleCount, setCycleCount] = useState<number>(initialTimer.cycleCount);
  const [consecutiveFocusCount, setConsecutiveFocusCount] = useState<number>(
    initialTimer.consecutiveFocusCount
  );
  const [hasStartedCurrentFocus, setHasStartedCurrentFocus] = useState<boolean>(
    initialTimer.hasStartedCurrentFocus
  );

  // Stadium Ambient Mixer State
  const [ambient, setAmbient] = useState<AmbientState>({
    active: {
      stadium: false,
      crowd: false,
      rain: false,
      radio: false,
      locker: false,
      lofi: false,
    },
    volumes: {
      stadium: 0.45,
      crowd: 0.4,
      rain: 0.5,
      radio: 0.35,
      locker: 0.45,
      lofi: 0.4,
    },
  });

  const lastTickRef = useRef<number | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const celebrationTimeoutRef = useRef<number | null>(null);
  const lastCommentaryMinuteRef = useRef<number>(-1);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToast(null), 4200);
  }, []);

  const triggerCelebration = useCallback(
    (payload: GoalCelebration) => {
      if (!settings.celebrationsEnabled && !payload.isAgainstArgentina) return;
      setCelebration(payload);
      if (celebrationTimeoutRef.current) {
        window.clearTimeout(celebrationTimeoutRef.current);
      }
      celebrationTimeoutRef.current = window.setTimeout(() => {
        setCelebration(null);
      }, 4300);
    },
    [settings.celebrationsEnabled]
  );

  const dismissCelebration = useCallback(() => {
    if (celebrationTimeoutRef.current) {
      window.clearTimeout(celebrationTimeoutRef.current);
    }
    setCelebration(null);
  }, []);

  // Persistence Effects
  useEffect(() => {
    saveSettings(settings);
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => saveSessions(sessions), [sessions]);
  useEffect(() => saveMetaStats(meta), [meta]);
  useEffect(() => saveActiveTaskId(activeTaskId), [activeTaskId]);

  useEffect(() => {
    saveTimerState({
      runId,
      mode,
      phase,
      isRunning,
      secondsLeft,
      totalPhaseSeconds,
      flowElapsedSeconds,
      flowGoalsAwardedInRun,
      cycleCount,
      consecutiveFocusCount,
      lastUpdatedAt: Date.now(),
      hasStartedCurrentFocus,
    });
  }, [
    runId,
    mode,
    phase,
    isRunning,
    secondsLeft,
    totalPhaseSeconds,
    flowElapsedSeconds,
    flowGoalsAwardedInRun,
    cycleCount,
    consecutiveFocusCount,
    hasStartedCurrentFocus,
  ]);

  // Stop ambient engine on unmount or when silent mode turns on
  useEffect(() => {
    if (settings.silentMode) {
      ambientEngine.stopAll();
    }
  }, [settings.silentMode]);

  useEffect(() => {
    return () => {
      ambientEngine.stopAll();
    };
  }, []);

  const careerStats = useMemo(
    () => computeCareerStats(sessions, tasks, settings, meta),
    [sessions, tasks, settings, meta]
  );

  // Detect newly unlocked achievements in real time
  useEffect(() => {
    const newlyUnlocked: string[] = [];
    for (const def of ACHIEVEMENTS) {
      if (meta.unlockedAchievements.includes(def.id)) continue;
      const res = def.evaluate(careerStats, meta);
      if (res.unlocked) {
        newlyUnlocked.push(def.id);
      }
    }
    if (newlyUnlocked.length > 0) {
      const firstDef = ACHIEVEMENTS.find((a) => a.id === newlyUnlocked[0]);
      setMeta((prev) => ({
        ...prev,
        unlockedAchievements: Array.from(
          new Set([...prev.unlockedAchievements, ...newlyUnlocked])
        ),
      }));
      if (firstDef) {
        showToast(`TROFEO DESBLOQUEADO: ${firstDef.title}`);
      }
    }
  }, [careerStats, meta, showToast]);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId && !t.completed) ?? null,
    [tasks, activeTaskId]
  );

  const allTasksDoneToday = useMemo(
    () => tasks.length > 0 && tasks.every((t) => t.completed),
    [tasks]
  );

  const getPhaseDuration = useCallback(
    (targetPhase: SessionPhase, currentSettings: Settings): number => {
      if (targetPhase === 'focus') return currentSettings.focusMinutes * 60;
      if (targetPhase === 'shortBreak') return currentSettings.shortBreakMinutes * 60;
      return currentSettings.longBreakMinutes * 60;
    },
    []
  );

  const canPlaySfx = settings.soundEnabled && !settings.silentMode;

  const sendBrowserNotification = useCallback(
    (title: string, body: string) => {
      if (
        settings.browserNotifications &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, { body });
        } catch {
          // ignore
        }
      }
    },
    [settings.browserNotifications]
  );

  const handleUpdateSettings = useCallback(
    (next: Settings) => {
      setSettings(next);
      if (!isRunning && !hasStartedCurrentFocus && mode === 'pomodoro') {
        const newTotal = getPhaseDuration(phase, next);
        setTotalPhaseSeconds(newTotal);
        setSecondsLeft(newTotal);
      }
    },
    [isRunning, hasStartedCurrentFocus, mode, phase, getPhaseDuration]
  );

  // Score an Argentine goal (anti-duplicate protected by creditKey)
  const awardArgentineGoal = useCallback(
    (durationSeconds: number, sessionMode: TimerMode, creditKey: string) => {
      if (hasCreditedRun(creditKey)) return;
      addCreditedRun(creditKey);

      const goalMeta = pickRandomGoalType();
      const nextConsecutive = consecutiveFocusCount + 1;
      const isHatTrick = nextConsecutive % 3 === 0;
      setConsecutiveFocusCount(nextConsecutive);

      if (isHatTrick) {
        setMeta((prev) => ({ ...prev, hatTricks: prev.hatTricks + 1 }));
      }

      const newSession: FocusSession = {
        id: crypto.randomUUID(),
        taskId: activeTask?.id ?? null,
        taskTitle: activeTask?.title ?? 'Jugada libre en el Azteca',
        tag: activeTask?.tag ?? 'Estudio',
        mode: sessionMode,
        durationSeconds,
        completedAt: new Date().toISOString(),
        goalsAwarded: 1,
        goalType: goalMeta.id,
        abandoned: false,
        runId: creditKey,
      };

      setSessions((prev) => [...prev, newSession]);

      if (activeTask) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === activeTask.id
              ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
              : t
          )
        );
      }

      const projectedTodayGoals = careerStats.todayGoals + 1;
      const line = isHatTrick
        ? pickCommentary('hatTrick')
        : projectedTodayGoals >= 5
        ? pickCommentary('goleada')
        : pickCommentary('goal');

      setCommentary(line);

      if (canPlaySfx) {
        playGoalFanfare(settings.notificationVolume);
      }

      triggerCelebration({
        goalType: goalMeta.id,
        goalName: goalMeta.name,
        commentary: `${goalMeta.description} ${line}`,
        isHatTrick,
        isOwnGoalByEngland: Boolean(goalMeta.isOwnGoalByEngland),
      });

      sendBrowserNotification(
        isHatTrick ? 'PomoDiego — ¡HAT-TRICK!' : `PomoDiego — ¡${goalMeta.name}!`,
        line
      );
    },
    [
      activeTask,
      consecutiveFocusCount,
      careerStats.todayGoals,
      canPlaySfx,
      settings.notificationVolume,
      triggerCelebration,
      sendBrowserNotification,
    ]
  );

  // Record an England goal on voluntary abandon (when penaltiesEnabled)
  const recordEnglandPenaltyGoal = useCallback(() => {
    const abandonLine = pickCommentary('abandon');
    setCommentary(abandonLine);
    setConsecutiveFocusCount(0);

    const concededSession: FocusSession = {
      id: crypto.randomUUID(),
      taskId: activeTask?.id ?? null,
      taskTitle: activeTask?.title ?? 'Abandono de jugada',
      tag: activeTask?.tag ?? 'Estudio',
      mode,
      durationSeconds: 0,
      completedAt: new Date().toISOString(),
      goalsAwarded: 0,
      abandoned: true,
    };
    setSessions((prev) => [...prev, concededSession]);

    if (canPlaySfx) {
      playConcededSound(settings.notificationVolume);
    }

    triggerCelebration({
      goalType: 'absurd_bounce',
      goalName: 'GOL INGLÉS DE CONTRA',
      commentary: abandonLine,
      isHatTrick: false,
      isOwnGoalByEngland: false,
      isAgainstArgentina: true,
    });
  }, [activeTask, mode, canPlaySfx, settings.notificationVolume, triggerCelebration]);

  const handlePhaseComplete = useCallback(() => {
    setIsRunning(false);

    if (phase === 'focus') {
      awardArgentineGoal(totalPhaseSeconds, 'pomodoro', `pomo:${runId}`);
      setHasStartedCurrentFocus(false);
      setRunId(crypto.randomUUID());

      const nextCycle = cycleCount + 1;
      setCycleCount(nextCycle);

      const isLong = nextCycle % settings.longBreakInterval === 0;
      const nextPhase: SessionPhase = isLong ? 'longBreak' : 'shortBreak';
      const nextDuration = getPhaseDuration(nextPhase, settings);

      setPhase(nextPhase);
      setTotalPhaseSeconds(nextDuration);
      setSecondsLeft(nextDuration);

      if (settings.autoStartBreaks) {
        setIsRunning(true);
      }
    } else {
      if (canPlaySfx) {
        playWhistle('kickoff', settings.notificationVolume);
      }

      setPhase('focus');
      setHasStartedCurrentFocus(false);
      setRunId(crypto.randomUUID());
      if (mode === 'flowtime') {
        setFlowElapsedSeconds(0);
        setFlowGoalsAwardedInRun(0);
        setTotalPhaseSeconds(0);
        setSecondsLeft(0);
      } else {
        const focusDuration = getPhaseDuration('focus', settings);
        setTotalPhaseSeconds(focusDuration);
        setSecondsLeft(focusDuration);
      }

      const msg = pickCommentary('start');
      setCommentary(msg);
      showToast('Se terminó el mate. ¡De vuelta a la cancha!');
      sendBrowserNotification('PomoDiego — Fin del entretiempo', msg);

      if (settings.autoStartFocus) {
        setHasStartedCurrentFocus(true);
        setIsRunning(true);
      }
    }
  }, [
    phase,
    mode,
    runId,
    totalPhaseSeconds,
    cycleCount,
    settings,
    canPlaySfx,
    awardArgentineGoal,
    getPhaseDuration,
    showToast,
    sendBrowserNotification,
  ]);

  // Main Accurate Timer Loop (stays synced even across background tabs)
  useEffect(() => {
    if (!isRunning) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - (lastTickRef.current ?? now)) / 1000);
      if (elapsed < 1) return;
      lastTickRef.current = now;

      if (mode === 'flowtime' && phase === 'focus') {
        setFlowElapsedSeconds((prev) => prev + elapsed);
      } else {
        setSecondsLeft((prev) => {
          const next = prev - elapsed;
          if (next <= 0) {
            window.setTimeout(() => handlePhaseComplete(), 0);
            return 0;
          }
          return next;
        });
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [isRunning, mode, phase, handlePhaseComplete]);

  // Flowtime Goal Check: award 1 goal every `flowGoalMinutes` accumulated!
  useEffect(() => {
    if (mode !== 'flowtime' || phase !== 'focus' || !isRunning) return;
    const blockSec = Math.max(60, settings.flowGoalMinutes * 60);
    const earnedBlocks = Math.floor(flowElapsedSeconds / blockSec);
    if (earnedBlocks > flowGoalsAwardedInRun) {
      const nextBlockNum = flowGoalsAwardedInRun + 1;
      setFlowGoalsAwardedInRun(nextBlockNum);
      awardArgentineGoal(blockSec, 'flowtime', `flow:${runId}:${nextBlockNum}`);
    }
  }, [
    mode,
    phase,
    isRunning,
    flowElapsedSeconds,
    flowGoalsAwardedInRun,
    settings.flowGoalMinutes,
    runId,
    awardArgentineGoal,
  ]);

  // Periodic fresh Argentine commentary every ~5 minutes during active focus
  useEffect(() => {
    if (!isRunning || phase !== 'focus') return;
    const elapsedFocusSec =
      mode === 'flowtime' ? flowElapsedSeconds : totalPhaseSeconds - secondsLeft;
    const fiveMinMark = Math.floor(elapsedFocusSec / 300);
    if (fiveMinMark > 0 && fiveMinMark !== lastCommentaryMinuteRef.current) {
      lastCommentaryMinuteRef.current = fiveMinMark;
      setCommentary(pickCommentary('focus'));
    }
  }, [isRunning, phase, mode, flowElapsedSeconds, totalPhaseSeconds, secondsLeft]);

  // Sync browser tab title
  useEffect(() => {
    if (!isRunning) {
      document.title = `PomoDiego (${careerStats.todayGoals}-${careerStats.todayConceded}) — ARG vs ING`;
      return;
    }
    const timeStr =
      mode === 'flowtime' && phase === 'focus'
        ? formatClock(flowElapsedSeconds)
        : formatClock(secondsLeft);
    const label = phase === 'focus' ? 'EN JUEGO' : 'MATE';
    document.title = `${timeStr} • ${label} (${careerStats.todayGoals}-${careerStats.todayConceded}) — PomoDiego`;
  }, [
    isRunning,
    mode,
    phase,
    secondsLeft,
    flowElapsedSeconds,
    careerStats.todayGoals,
    careerStats.todayConceded,
  ]);

  // Controls Handlers
  const handleToggleRun = useCallback(() => {
    setIsRunning((prev) => {
      const next = !prev;
      if (next) {
        if (phase === 'focus') {
          if (!hasStartedCurrentFocus) {
            setHasStartedCurrentFocus(true);
            lastCommentaryMinuteRef.current = 0;
            setCommentary(pickCommentary('start'));
            if (canPlaySfx) playWhistle('kickoff', settings.notificationVolume);
          } else {
            setCommentary(pickCommentary('focus'));
          }
        } else {
          setCommentary(pickCommentary('break'));
        }
      } else {
        if (phase === 'focus' && hasStartedCurrentFocus) {
          setCommentary(pickCommentary('pause'));
          if (canPlaySfx) playWhistle('halftime', settings.notificationVolume * 0.7);
        }
      }
      return next;
    });
  }, [phase, hasStartedCurrentFocus, canPlaySfx, settings.notificationVolume]);

  const handleResetOrAbandon = useCallback(() => {
    const flowBlockSec = Math.max(60, settings.flowGoalMinutes * 60);
    const isActiveFocusAbandon =
      phase === 'focus' &&
      hasStartedCurrentFocus &&
      ((mode === 'pomodoro' && totalPhaseSeconds - secondsLeft >= 15) ||
        (mode === 'flowtime' && flowElapsedSeconds >= 15 && flowElapsedSeconds < flowBlockSec));

    if (isActiveFocusAbandon && settings.penaltiesEnabled) {
      recordEnglandPenaltyGoal();
    } else if (phase === 'focus') {
      setCommentary(pickCommentary('idle'));
    }

    setIsRunning(false);
    setHasStartedCurrentFocus(false);
    setRunId(crypto.randomUUID());
    lastCommentaryMinuteRef.current = -1;

    if (mode === 'flowtime' && phase === 'focus') {
      setFlowElapsedSeconds(0);
      setFlowGoalsAwardedInRun(0);
    } else {
      setSecondsLeft(totalPhaseSeconds);
    }
  }, [
    phase,
    mode,
    hasStartedCurrentFocus,
    totalPhaseSeconds,
    secondsLeft,
    flowElapsedSeconds,
    settings.flowGoalMinutes,
    settings.penaltiesEnabled,
    recordEnglandPenaltyGoal,
  ]);

  const handleModeChange = (nextMode: TimerMode) => {
    if (nextMode === mode) return;
    setIsRunning(false);
    setHasStartedCurrentFocus(false);
    setRunId(crypto.randomUUID());
    setMode(nextMode);
    setPhase('focus');
    if (nextMode === 'flowtime') {
      setFlowElapsedSeconds(0);
      setFlowGoalsAwardedInRun(0);
      setTotalPhaseSeconds(0);
      setSecondsLeft(0);
    } else {
      const dur = getPhaseDuration('focus', settings);
      setTotalPhaseSeconds(dur);
      setSecondsLeft(dur);
    }
    setCommentary(pickCommentary('idle'));
  };

  const handlePhaseChange = (nextPhase: SessionPhase) => {
    setIsRunning(false);
    setHasStartedCurrentFocus(false);
    setRunId(crypto.randomUUID());
    setPhase(nextPhase);
    const dur = getPhaseDuration(nextPhase, settings);
    setTotalPhaseSeconds(dur);
    setSecondsLeft(dur);
    setCommentary(nextPhase === 'focus' ? pickCommentary('idle') : pickCommentary('break'));
  };

  const handleSkip = () => {
    // Skipping never grants duplicate/free goals!
    setIsRunning(false);
    setHasStartedCurrentFocus(false);
    setRunId(crypto.randomUUID());
    if (phase === 'focus') {
      const dur = getPhaseDuration('shortBreak', settings);
      setPhase('shortBreak');
      setTotalPhaseSeconds(dur);
      setSecondsLeft(dur);
      setCommentary(pickCommentary('break'));
    } else {
      setPhase('focus');
      if (mode === 'flowtime') {
        setFlowElapsedSeconds(0);
        setFlowGoalsAwardedInRun(0);
      } else {
        const dur = getPhaseDuration('focus', settings);
        setTotalPhaseSeconds(dur);
        setSecondsLeft(dur);
      }
      setCommentary(pickCommentary('idle'));
    }
  };

  const handleTakeFlowBreak = () => {
    if (flowElapsedSeconds < 10) return;
    setIsRunning(false);

    // Record leftover focus seconds (without adding a free goal if below threshold)
    const blockSec = Math.max(60, settings.flowGoalMinutes * 60);
    const remainderSec = flowElapsedSeconds - flowGoalsAwardedInRun * blockSec;
    if (remainderSec >= 60) {
      const partialSession: FocusSession = {
        id: crypto.randomUUID(),
        taskId: activeTask?.id ?? null,
        taskTitle: activeTask?.title ?? 'Sesión Flowtime',
        tag: activeTask?.tag ?? 'Estudio',
        mode: 'flowtime',
        durationSeconds: remainderSec,
        completedAt: new Date().toISOString(),
        goalsAwarded: 0,
        abandoned: false,
      };
      setSessions((prev) => [...prev, partialSession]);
    }

    const breakSec = Math.max(
      60,
      Math.round((flowElapsedSeconds * settings.flowBreakPercent) / 100)
    );
    setFlowElapsedSeconds(0);
    setFlowGoalsAwardedInRun(0);
    setHasStartedCurrentFocus(false);
    setRunId(crypto.randomUUID());
    setPhase('shortBreak');
    setTotalPhaseSeconds(breakSec);
    setSecondsLeft(breakSec);
    setIsRunning(true);
    setCommentary(pickCommentary('break'));
    if (canPlaySfx) playWhistle('halftime', settings.notificationVolume);
    showToast(`¡Sale un amargo! Descanso proporcional de ${Math.round(breakSec / 60)} min.`);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && celebration) {
        dismissCelebration();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (settingsOpen || newspaperOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleRun();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleResetOrAbandon();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    celebration,
    dismissCelebration,
    settingsOpen,
    newspaperOpen,
    handleToggleRun,
    handleResetOrAbandon,
  ]);

  // Task Handlers (El Plantel)
  const handleAddTask = (title: string, estimatedPomodoros: number, tag: TaskTag) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      estimatedPomodoros,
      completedPomodoros: 0,
      completed: false,
      tag,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
    if (!activeTaskId) {
      setActiveTaskId(newTask.id);
    }
  };

  const handleToggleComplete = (id: string) => {
    let justCompleted = false;
    const nextTasks = tasks.map((t) => {
      if (t.id !== id) return t;
      justCompleted = !t.completed;
      return {
        ...t,
        completed: !t.completed,
        completedAt: !t.completed ? new Date().toISOString() : undefined,
      };
    });
    setTasks(nextTasks);

    if (justCompleted) {
      showToast('¡ASISTENCIA SUMADA! Gran pase filtrado.');
      const allNowComplete = nextTasks.length > 0 && nextTasks.every((t) => t.completed);
      if (allNowComplete) {
        const todayKey = getLocalDateKey(new Date());
        setMeta((prev) =>
          prev.allTasksCompletedDays.includes(todayKey)
            ? prev
            : { ...prev, allTasksCompletedDays: [...prev.allTasksCompletedDays, todayKey] }
        );
        setCommentary(pickCommentary('allTasksDone'));
        if (canPlaySfx) playGoalFanfare(settings.notificationVolume);
      }
    }

    if (activeTaskId === id) {
      const nextPending = nextTasks.find((t) => t.id !== id && !t.completed);
      setActiveTaskId(nextPending?.id ?? null);
    }
  };

  const handleUpdateEstimate = (id: string, delta: number) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, estimatedPomodoros: Math.min(20, Math.max(1, t.estimatedPomodoros + delta)) }
          : t
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    const next = tasks.filter((t) => t.id !== id);
    setTasks(next);
    if (activeTaskId === id) {
      const nextPending = next.find((t) => !t.completed);
      setActiveTaskId(nextPending?.id ?? null);
    }
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  };

  // Ambient Mixer Handlers
  const handleToggleTrack = (id: AmbientTrackId) => {
    if (settings.silentMode) return;
    setAmbient((prev) => {
      const willPlay = !prev.active[id];
      if (willPlay) {
        ambientEngine.startTrack(id, prev.volumes[id]);
      } else {
        ambientEngine.stopTrack(id);
      }
      return {
        ...prev,
        active: { ...prev.active, [id]: willPlay },
      };
    });
  };

  const handleVolumeChange = (id: AmbientTrackId, volume: number) => {
    ambientEngine.setTrackVolume(id, volume);
    setAmbient((prev) => ({
      ...prev,
      volumes: { ...prev.volumes, [id]: volume },
    }));
  };

  const handleStopAllAmbient = () => {
    ambientEngine.stopAll();
    setAmbient((prev) => ({
      ...prev,
      active: {
        stadium: false,
        crowd: false,
        rain: false,
        radio: false,
        locker: false,
        lofi: false,
      },
    }));
  };

  const handleToggleSilentMode = () => {
    setSettings((prev) => {
      const nextSilent = !prev.silentMode;
      if (nextSilent) {
        ambientEngine.stopAll();
        setAmbient((a) => ({
          ...a,
          active: {
            stadium: false,
            crowd: false,
            rain: false,
            radio: false,
            locker: false,
            lofi: false,
          },
        }));
      }
      return { ...prev, silentMode: nextSilent };
    });
  };

  const unlockedAchievementsCount = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.evaluate(careerStats, meta).unlocked).length,
    [careerStats, meta]
  );

  return (
    <div className="min-h-screen transition-colors duration-200">
      {/* RETRO 16-BIT SPORTS HEADER */}
      <header className="sticky top-0 z-30 border-b-3 border-[#101820] bg-[#102A43] text-[#F8F5E9]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border-2 border-[#101820] bg-[#74ACDF] shadow-[2px_2px_0px_#101820]">
              <PixelBall className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-pixel text-sm tracking-wide text-[#F8F5E9] sm:text-base">
                  POMO<span className="text-[#74ACDF]">DIEGO</span>
                </h1>
                <PixelFlagArgentina className="hidden h-4 w-6 sm:block" />
              </div>
              <p className="hidden text-[11px] font-medium text-[#98C8F2] md:block">
                La productividad es lo más lindo que hay.
              </p>
            </div>
          </div>

          {/* Center Tabs */}
          <nav className="inline-flex border-2 border-[#101820] bg-[#0B1219] p-0.5">
            {(
              [
                { id: 'match', label: 'Partido' },
                { id: 'career', label: 'Carrera' },
                { id: 'trophy', label: `Vitrina (${unlockedAchievementsCount})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`font-pixel-sub px-3 py-1.5 text-[11px] font-bold uppercase transition sm:px-3.5 ${
                  tab === item.id
                    ? 'bg-[#F4C542] text-[#101820]'
                    : 'text-[#98C8F2] hover:text-[#F8F5E9]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Toolbar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setNewspaperOpen(true)}
              title="Generar portada de El PomoDeportivo (PNG)"
              className="arcade-btn font-pixel-sub flex items-center gap-1.5 bg-[#F8F5E9] px-2.5 py-1.5 text-[10px] font-bold uppercase text-[#102A43]"
            >
              <PixelNewspaper className="h-4 w-4" />
              <span className="hidden sm:inline">Diario</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  minimalFocusMode: !prev.minimalFocusMode,
                }))
              }
              title={
                settings.minimalFocusMode
                  ? 'Desactivar modo concentración minimalista'
                  : 'Activar modo concentración minimalista (cancha tranquila)'
              }
              className={`arcade-btn flex h-8 w-8 items-center justify-center ${
                settings.minimalFocusMode
                  ? 'bg-[#438B45] text-[#F8F5E9]'
                  : 'bg-[#1D2F45] text-[#98C8F2]'
              }`}
            >
              {settings.minimalFocusMode ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  theme: prev.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              title={
                settings.theme === 'dark'
                  ? 'Cambiar a estadio de día (Modo Claro)'
                  : 'Cambiar a estadio nocturno (Modo Oscuro)'
              }
              className="arcade-btn flex h-8 w-8 items-center justify-center bg-[#1D2F45] text-[#F4C542]"
            >
              {settings.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4 text-[#74ACDF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Vestuario & Ajustes"
              className="arcade-btn flex h-8 w-8 items-center justify-center bg-[#1D2F45] text-[#F8F5E9]"
            >
              <SettingsIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="arg-ribbon h-1.5 w-full" />
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
        {tab === 'match' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT SECTOR (~58% / ~55% desktop): EL PARTIDO + CABINA DE SONIDO */}
            <div className="space-y-5 lg:col-span-7">
              <MatchArena
                mode={mode}
                phase={phase}
                isRunning={isRunning}
                secondsLeft={secondsLeft}
                totalPhaseSeconds={totalPhaseSeconds}
                flowElapsedSeconds={flowElapsedSeconds}
                hasStartedCurrentFocus={hasStartedCurrentFocus}
                consecutiveFocusCount={consecutiveFocusCount}
                todayGoals={careerStats.todayGoals}
                todayConceded={careerStats.todayConceded}
                todaySeconds={careerStats.todaySeconds}
                commentary={commentary}
                celebration={celebration}
                allTasksDoneToday={allTasksDoneToday}
                settings={settings}
                activeTask={activeTask}
                onModeChange={handleModeChange}
                onPhaseChange={handlePhaseChange}
                onToggleRun={handleToggleRun}
                onResetOrAbandon={handleResetOrAbandon}
                onSkip={handleSkip}
                onTakeFlowBreak={handleTakeFlowBreak}
                onDismissCelebration={dismissCelebration}
              />

              <StadiumAudioMixer
                state={ambient}
                silentMode={settings.silentMode}
                onToggleTrack={handleToggleTrack}
                onVolumeChange={handleVolumeChange}
                onStopAll={handleStopAllAmbient}
                onToggleSilentMode={handleToggleSilentMode}
                onTestWhistle={() => playWhistle('kickoff', settings.notificationVolume)}
                onTestNetHit={() => playNetHit(settings.notificationVolume)}
                onTestGoal={() => playGoalFanfare(settings.notificationVolume)}
              />
            </div>

            {/* RIGHT SECTOR (~42% desktop): EL PLANTEL */}
            <div className="lg:col-span-5">
              <SquadTasks
                tasks={tasks}
                activeTaskId={activeTaskId}
                focusMinutes={settings.focusMinutes}
                jerseyNumber={settings.jerseyNumber}
                onAddTask={handleAddTask}
                onSelectTask={setActiveTaskId}
                onToggleComplete={handleToggleComplete}
                onUpdateEstimate={handleUpdateEstimate}
                onDeleteTask={handleDeleteTask}
                onClearCompleted={handleClearCompleted}
              />
            </div>
          </div>
        )}

        {tab === 'career' && (
          <CareerStats
            stats={careerStats}
            sessions={sessions}
            settings={settings}
            onOpenNewspaper={() => setNewspaperOpen(true)}
          />
        )}

        {tab === 'trophy' && <TrophyCabinet stats={careerStats} meta={meta} />}
      </main>

      {/* RETRO TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 border-3 border-[#101820] bg-[#F4C542] px-4 py-2.5 text-xs font-extrabold text-[#101820] shadow-[4px_4px_0px_#101820]">
          <PixelTrophy className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* NEWSPAPER COVER MODAL (1080x1920 PNG) */}
      <NewspaperModal
        isOpen={newspaperOpen}
        stats={careerStats}
        tasks={tasks}
        settings={settings}
        onClose={() => setNewspaperOpen(false)}
      />

      {/* SETTINGS MODAL */}
      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onUpdate={handleUpdateSettings}
        onResetHistory={() => {
          setSessions([]);
          setMeta(DEFAULT_META_STATS);
          setConsecutiveFocusCount(0);
          setCycleCount(0);
          showToast('Historial reiniciado. ¡Arranca una nueva temporada!');
        }}
      />
    </div>
  );
};

export default App;
