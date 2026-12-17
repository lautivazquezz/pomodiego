import React from 'react';
import { X, RotateCcw, Bell } from 'lucide-react';
import { AnimationIntensity, PlayerPosition, Settings } from '../types';
import { DEFAULT_SETTINGS } from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  settings: Settings;
  onClose: () => void;
  onUpdate: (next: Settings) => void;
  onResetHistory: () => void;
}

const POSITIONS: PlayerPosition[] = [
  'ENGANCHE',
  'DELANTERO',
  'MEDIOCAMPISTA',
  'DEFENSOR',
  'ARQUERO',
];

const ANIMATION_MODES: { id: AnimationIntensity; label: string }[] = [
  { id: 'full', label: 'Completa' },
  { id: 'subtle', label: 'Suave' },
  { id: 'none', label: 'Sin anim.' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdate,
  onResetHistory,
}) => {
  if (!isOpen) return null;

  const updateField = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    onUpdate({ ...settings, [key]: value });
  };

  const handleToggleBrowserNotifications = async () => {
    if (!settings.browserNotifications && 'Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        updateField('browserNotifications', true);
      }
    } else {
      updateField('browserNotifications', false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101820]/75 p-4"
      onClick={onClose}
    >
      <div
        className="retro-card flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-3 border-[#101820] bg-[#102A43] px-5 py-3.5 text-[#F8F5E9]">
          <div>
            <h2 className="font-pixel text-xs uppercase text-[#F4C542]">
              Vestuario & Ajustes
            </h2>
            <p className="mt-0.5 text-[11px] text-[#98C8F2]">
              Personalizá tu jugador, reglas del partido y tiempos
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="arcade-btn flex h-8 w-8 items-center justify-center bg-[#1D2F45] text-[#F8F5E9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* 1. Player Profile */}
          <div>
            <h3 className="font-pixel-sub mb-3 text-[11px] font-bold uppercase tracking-wider text-[#438B45] dark:text-[#7ED180]">
              Ficha del Jugador
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Nombre del jugador
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={settings.playerName}
                  onChange={(e) => updateField('playerName', e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full border-2 border-[#102A43] bg-[#F8F5E9] px-3 py-1.5 text-sm font-semibold text-[#102A43] outline-none focus:border-[#74ACDF] dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F8F5E9]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Ciudad / Provincia
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={settings.playerOrigin}
                  onChange={(e) => updateField('playerOrigin', e.target.value)}
                  placeholder="Ej: Córdoba"
                  className="w-full border-2 border-[#102A43] bg-[#F8F5E9] px-3 py-1.5 text-sm font-semibold text-[#102A43] outline-none focus:border-[#74ACDF] dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F8F5E9]"
                />
              </label>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Camiseta Nº
                </span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={settings.jerseyNumber}
                  onChange={(e) =>
                    updateField(
                      'jerseyNumber',
                      Math.min(99, Math.max(1, Number(e.target.value) || 10))
                    )
                  }
                  className="font-mono-num w-full border-2 border-[#102A43] bg-[#F8F5E9] px-3 py-1.5 text-sm font-bold text-[#102A43] outline-none focus:border-[#74ACDF] dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F4C542]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Posición
                </span>
                <select
                  value={settings.playerPosition}
                  onChange={(e) => updateField('playerPosition', e.target.value as PlayerPosition)}
                  className="w-full border-2 border-[#102A43] bg-[#F8F5E9] px-2 py-1.5 text-xs font-bold text-[#102A43] outline-none focus:border-[#74ACDF] dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F8F5E9]"
                >
                  {POSITIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Meta goles/día
                </span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={settings.dailyGoalTarget}
                  onChange={(e) =>
                    updateField(
                      'dailyGoalTarget',
                      Math.min(20, Math.max(1, Number(e.target.value) || 4))
                    )
                  }
                  className="font-mono-num w-full border-2 border-[#102A43] bg-[#F8F5E9] px-3 py-1.5 text-sm font-bold text-[#102A43] outline-none focus:border-[#74ACDF] dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F4C542]"
                />
              </label>
            </div>
          </div>

          {/* 2. Durations */}
          <div className="border-t-2 border-[#102A43]/15 pt-5 dark:border-[#243B55]">
            <h3 className="font-pixel-sub mb-3 text-[11px] font-bold uppercase tracking-wider text-[#438B45] dark:text-[#7ED180]">
              Tiempos del Partido (minutos)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  { key: 'focusMinutes', label: 'Pomodoro', min: 1, max: 90 },
                  { key: 'shortBreakMinutes', label: 'Desc. corto', min: 1, max: 30 },
                  { key: 'longBreakMinutes', label: 'Desc. largo', min: 5, max: 60 },
                ] as const
              ).map((item) => (
                <label key={item.key} className="block">
                  <span className="mb-1 block text-xs font-bold text-[#102A43] dark:text-[#F8F5E9]">
                    {item.label}
                  </span>
                  <input
                    type="number"
                    min={item.min}
                    max={item.max}
                    value={settings[item.key]}
                    onChange={(e) =>
                      updateField(
                        item.key,
                        Math.min(item.max, Math.max(item.min, Number(e.target.value) || item.min))
                      )
                    }
                    className="font-mono-num w-full border-2 border-[#102A43] bg-[#F8F5E9] px-3 py-1.5 text-sm font-bold text-[#102A43] outline-none focus:border-[#74ACDF] dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F8F5E9]"
                  />
                </label>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3">
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Largo cada
                </span>
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={settings.longBreakInterval}
                  onChange={(e) =>
                    updateField(
                      'longBreakInterval',
                      Math.min(8, Math.max(2, Number(e.target.value) || 4))
                    )
                  }
                  className="font-mono-num w-full border-2 border-[#102A43] bg-[#F8F5E9] px-3 py-1.5 text-sm font-bold text-[#102A43] outline-none dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F8F5E9]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[11px] font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Gol Flow (m)
                </span>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={settings.flowGoalMinutes}
                  onChange={(e) =>
                    updateField(
                      'flowGoalMinutes',
                      Math.min(90, Math.max(5, Number(e.target.value) || 25))
                    )
                  }
                  className="font-mono-num w-full border-2 border-[#102A43] bg-[#F8F5E9] px-3 py-1.5 text-sm font-bold text-[#102A43] outline-none dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F8F5E9]"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-[11px] font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Desc. Flow (%)
                </span>
                <input
                  type="number"
                  min={10}
                  max={50}
                  step={5}
                  value={settings.flowBreakPercent}
                  onChange={(e) =>
                    updateField(
                      'flowBreakPercent',
                      Math.min(50, Math.max(10, Number(e.target.value) || 20))
                    )
                  }
                  className="font-mono-num w-full border-2 border-[#102A43] bg-[#F8F5E9] px-3 py-1.5 text-sm font-bold text-[#102A43] outline-none dark:border-[#243B55] dark:bg-[#0E1824] dark:text-[#F8F5E9]"
                />
              </label>
            </div>
          </div>

          {/* 3. Match Rules & Experience */}
          <div className="space-y-3 border-t-2 border-[#102A43]/15 pt-5 dark:border-[#243B55]">
            <h3 className="font-pixel-sub text-[11px] font-bold uppercase tracking-wider text-[#438B45] dark:text-[#7ED180]">
              Reglas, Animaciones y Audio
            </h3>

            {/* Animation intensity */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#102A43] dark:text-[#F8F5E9]">
                  Intensidad de animaciones
                </p>
                <p className="text-[11px] text-[#102A43]/65 dark:text-[#98C8F2]/75">
                  Elegí el ritmo visual de la cancha e hinchada
                </p>
              </div>
              <div className="inline-flex border-2 border-[#101820] bg-[#102A43] p-0.5">
                {ANIMATION_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateField('animationIntensity', m.id)}
                    className={`font-pixel-sub px-2 py-1 text-[10px] font-bold uppercase ${
                      settings.animationIntensity === m.id
                        ? 'bg-[#F4C542] text-[#101820]'
                        : 'text-[#98C8F2]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {[
              {
                label: 'Celebraciones de gol',
                desc: 'Cartel GOOOOOL, papelitos y festejo de El Diez',
                checked: settings.celebrationsEnabled,
                onChange: () => updateField('celebrationsEnabled', !settings.celebrationsEnabled),
              },
              {
                label: 'Penalizaciones (gol inglés)',
                desc: 'Abandonar una sesión ya iniciada suma 1 gol a Inglaterra',
                checked: settings.penaltiesEnabled,
                onChange: () => updateField('penaltiesEnabled', !settings.penaltiesEnabled),
              },
              {
                label: 'Modo concentración minimalista',
                desc: 'Oculta hinchada y carteles en movimiento durante el partido',
                checked: settings.minimalFocusMode,
                onChange: () => updateField('minimalFocusMode', !settings.minimalFocusMode),
              },
              {
                label: 'Auto-iniciar descansos',
                desc: 'Empieza el mate automáticamente al convertir un gol',
                checked: settings.autoStartBreaks,
                onChange: () => updateField('autoStartBreaks', !settings.autoStartBreaks),
              },
              {
                label: 'Auto-iniciar siguiente tiempo',
                desc: 'Vuelve al foco al terminar el descanso',
                checked: settings.autoStartFocus,
                onChange: () => updateField('autoStartFocus', !settings.autoStartFocus),
              },
              {
                label: 'Efectos sonoros (silbato y gol)',
                desc: 'Sonidos retro de estadio al arrancar o meter gol',
                checked: settings.soundEnabled,
                onChange: () => updateField('soundEnabled', !settings.soundEnabled),
              },
            ].map((toggle) => (
              <div key={toggle.label} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#102A43] dark:text-[#F8F5E9]">
                    {toggle.label}
                  </p>
                  <p className="text-[11px] text-[#102A43]/65 dark:text-[#98C8F2]/75">
                    {toggle.desc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={toggle.checked}
                  onClick={toggle.onChange}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer border-2 border-[#101820] transition-colors ${
                    toggle.checked ? 'bg-[#438B45]' : 'bg-[#CBD5E1] dark:bg-[#243B55]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 translate-y-0.5 border border-[#101820] bg-[#F8F5E9] transition-transform ${
                      toggle.checked ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}

            {settings.soundEnabled && !settings.silentMode && (
              <div className="pt-1">
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-[#102A43] dark:text-[#98C8F2]">
                  <span>Volumen de efectos</span>
                  <span className="font-mono-num">
                    {Math.round(settings.notificationVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.1}
                  value={settings.notificationVolume}
                  onChange={(e) => updateField('notificationVolume', Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-[#438B45]"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#74ACDF]" />
                <div>
                  <p className="text-sm font-bold text-[#102A43] dark:text-[#F8F5E9]">
                    Notificaciones del navegador
                  </p>
                  <p className="text-[11px] text-[#102A43]/65 dark:text-[#98C8F2]/75">
                    Avisarte del gol aunque estés en otra pestaña
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.browserNotifications}
                onClick={handleToggleBrowserNotifications}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer border-2 border-[#101820] transition-colors ${
                  settings.browserNotifications ? 'bg-[#438B45]' : 'bg-[#CBD5E1] dark:bg-[#243B55]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 translate-y-0.5 border border-[#101820] bg-[#F8F5E9] transition-transform ${
                    settings.browserNotifications ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Reset options */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#102A43]/15 pt-4 dark:border-[#243B55]">
            <button
              type="button"
              onClick={() => onUpdate({ ...DEFAULT_SETTINGS, theme: settings.theme })}
              className="flex items-center gap-1.5 text-xs font-bold text-[#102A43]/70 hover:text-[#102A43] dark:text-[#98C8F2] dark:hover:text-[#F8F5E9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar ajustes
            </button>

            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    '¿Seguro que querés reiniciar el historial de goles, partidos y logros? Tus tareas se mantendrán.'
                  )
                ) {
                  onResetHistory();
                }
              }}
              className="text-xs font-bold text-[#D63031] hover:underline"
            >
              Reiniciar historial de carrera
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
