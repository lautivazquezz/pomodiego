import React from 'react';
import {
  CloudRain,
  Radio,
  Music2,
  Volume2,
  VolumeX,
  Users,
  Waves,
  Building2,
} from 'lucide-react';
import { AmbientTrackId } from '../types';
import { PixelWhistle, PixelBall } from './PixelIcons';

export interface AmbientState {
  active: Record<AmbientTrackId, boolean>;
  volumes: Record<AmbientTrackId, number>;
}

interface StadiumAudioMixerProps {
  state: AmbientState;
  silentMode: boolean;
  onToggleTrack: (id: AmbientTrackId) => void;
  onVolumeChange: (id: AmbientTrackId, volume: number) => void;
  onStopAll: () => void;
  onToggleSilentMode: () => void;
  onTestWhistle: () => void;
  onTestNetHit: () => void;
  onTestGoal: () => void;
}

const TRACKS: {
  id: AmbientTrackId;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'stadium', label: 'Murmullo Estadio', desc: 'Tribuna suave', icon: Building2 },
  { id: 'crowd', label: 'Hinchada Arg.', desc: 'Bombo y aliento', icon: Users },
  { id: 'rain', label: 'Lluvia Estadio', desc: 'Césped mojado', icon: CloudRain },
  { id: 'radio', label: 'Radio AM \'86', desc: 'Estática retro', icon: Radio },
  { id: 'locker', label: 'Vestuario', desc: 'Calma profunda', icon: Waves },
  { id: 'lofi', label: 'Lo-Fi Pad', desc: 'Armónico', icon: Music2 },
];

export const StadiumAudioMixer: React.FC<StadiumAudioMixerProps> = ({
  state,
  silentMode,
  onToggleTrack,
  onVolumeChange,
  onStopAll,
  onToggleSilentMode,
  onTestWhistle,
  onTestNetHit,
  onTestGoal,
}) => {
  const activeCount = Object.values(state.active).filter(Boolean).length;

  return (
    <section className="retro-card p-4 sm:p-5">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#102A43]/20 pb-3 dark:border-[#74ACDF]/20">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center border-2 border-[#101820] bg-[#74ACDF] text-[#101820]">
            {silentMode ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </div>
          <div>
            <h2 className="font-pixel-sub text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-[#F8F5E9]">
              Cabina de Sonido
            </h2>
            <p className="text-[11px] text-[#102A43]/70 dark:text-[#F8F5E9]/65">
              Mezclá el clima del estadio (100% offline)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onTestWhistle}
            disabled={silentMode}
            title="Probar silbato del árbitro"
            className="arcade-btn flex items-center gap-1 bg-[#F8F5E9] px-2 py-1 text-[10px] font-bold text-[#102A43] dark:bg-[#1D2F45] dark:text-[#F8F5E9]"
          >
            <PixelWhistle className="h-3.5 w-3.5" />
            Silbato
          </button>
          <button
            type="button"
            onClick={onTestNetHit}
            disabled={silentMode}
            title="Probar pelota en la red"
            className="arcade-btn flex items-center gap-1 bg-[#F8F5E9] px-2 py-1 text-[10px] font-bold text-[#102A43] dark:bg-[#1D2F45] dark:text-[#F8F5E9]"
          >
            <PixelBall className="h-3.5 w-3.5" />
            Red
          </button>
          <button
            type="button"
            onClick={onTestGoal}
            disabled={silentMode}
            title="Probar festejo de gol"
            className="arcade-btn font-pixel-sub bg-[#F4C542] px-2 py-1 text-[10px] font-bold text-[#101820]"
          >
            GOL
          </button>
          <button
            type="button"
            onClick={onToggleSilentMode}
            className={`arcade-btn font-pixel-sub px-2 py-1 text-[10px] font-bold uppercase ${
              silentMode
                ? 'bg-[#D63031] text-[#F8F5E9]'
                : 'bg-[#102A43] text-[#F8F5E9] dark:bg-[#243B55]'
            }`}
          >
            {silentMode ? 'Silenciado' : 'Mute'}
          </button>
          {activeCount > 0 && !silentMode && (
            <button
              type="button"
              onClick={onStopAll}
              className="arcade-btn font-pixel-sub bg-[#EFE9D5] px-2 py-1 text-[10px] font-bold text-[#D63031] dark:bg-[#0E1824]"
            >
              Parar ({activeCount})
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {TRACKS.map((track) => {
          const Icon = track.icon;
          const isOn = !silentMode && state.active[track.id];
          const vol = state.volumes[track.id];

          return (
            <div
              key={track.id}
              className={`border-2 p-2.5 transition-colors ${
                isOn
                  ? 'border-[#102A43] bg-[#74ACDF]/20 dark:border-[#74ACDF] dark:bg-[#74ACDF]/15'
                  : 'border-[#102A43]/35 bg-[#EFE9D5]/70 hover:border-[#102A43] dark:border-[#243B55] dark:bg-[#0E1824]/80 dark:hover:border-[#74ACDF]/60'
              }`}
            >
              <button
                type="button"
                disabled={silentMode}
                onClick={() => onToggleTrack(track.id)}
                className="flex w-full items-center gap-2 text-left disabled:opacity-45"
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center border-2 border-[#101820] ${
                    isOn
                      ? 'bg-[#438B45] text-[#F8F5E9]'
                      : 'bg-[#F8F5E9] text-[#102A43] dark:bg-[#1B2D42] dark:text-[#74ACDF]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-[#102A43] dark:text-[#F8F5E9]">
                    {track.label}
                  </p>
                  <p className="text-[10px] text-[#102A43]/65 dark:text-[#F8F5E9]/55">
                    {isOn ? `${Math.round(vol * 100)}%` : track.desc}
                  </p>
                </div>
              </button>

              {isOn && (
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={vol}
                  onChange={(e) => onVolumeChange(track.id, Number(e.target.value))}
                  aria-label={`Volumen de ${track.label}`}
                  className="mt-2 h-1.5 w-full cursor-pointer accent-[#438B45]"
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
