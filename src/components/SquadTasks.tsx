import React, { useState } from 'react';
import { Plus, Check, Trash2, Minus, ClipboardList } from 'lucide-react';
import { TAG_STYLES, Task, TaskTag } from '../types';
import { formatDurationShort } from '../utils/stats';
import { PixelBall, PixelJersey, PixelTrophy } from './PixelIcons';

interface SquadTasksProps {
  tasks: Task[];
  activeTaskId: string | null;
  focusMinutes: number;
  jerseyNumber: number;
  onAddTask: (title: string, estimatedPomodoros: number, tag: TaskTag) => void;
  onSelectTask: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onUpdateEstimate: (id: string, delta: number) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
}

const TAGS: TaskTag[] = ['Estudio', 'Código', 'Trabajo', 'Personal'];

export const SquadTasks: React.FC<SquadTasksProps> = ({
  tasks,
  activeTaskId,
  focusMinutes,
  jerseyNumber,
  onAddTask,
  onSelectTask,
  onToggleComplete,
  onUpdateEstimate,
  onDeleteTask,
  onClearCompleted,
}) => {
  const [title, setTitle] = useState('');
  const [estimate, setEstimate] = useState(2);
  const [tag, setTag] = useState<TaskTag>('Estudio');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask(trimmed, estimate, tag);
    setTitle('');
    setEstimate(2);
  };

  const pendingTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);
  const activeTask = pendingTasks.find((t) => t.id === activeTaskId) ?? null;
  const benchTasks = pendingTasks.filter((t) => t.id !== activeTask?.id);

  const remainingPomodoros = pendingTasks.reduce(
    (sum, t) => sum + Math.max(0, t.estimatedPomodoros - t.completedPomodoros),
    0
  );
  const remainingSeconds = remainingPomodoros * focusMinutes * 60;

  const allCleared = tasks.length > 0 && pendingTasks.length === 0;

  const renderTaskRow = (task: Task, role: 'pitch' | 'bench' | 'played') => {
    const isPitch = role === 'pitch';
    const isPlayed = role === 'played';
    const progressPct = Math.min(
      100,
      Math.round((task.completedPomodoros / Math.max(1, task.estimatedPomodoros)) * 100)
    );

    return (
      <div
        key={task.id}
        onClick={() => !isPlayed && onSelectTask(task.id)}
        className={`group relative border-2 p-3 transition-all ${
          isPitch
            ? 'border-[#102A43] bg-[#74ACDF]/20 shadow-[3px_3px_0px_#102A43] dark:border-[#74ACDF] dark:bg-[#74ACDF]/15 dark:shadow-[3px_3px_0px_#060B10]'
            : isPlayed
            ? 'cursor-default border-[#102A43]/30 bg-[#EFE9D5]/60 opacity-75 dark:border-[#243B55] dark:bg-[#0E1824]/60'
            : 'cursor-pointer border-[#102A43]/50 bg-[#F8F5E9] hover:border-[#102A43] hover:bg-[#EFE9D5]/70 dark:border-[#243B55] dark:bg-[#101C2A] dark:hover:border-[#74ACDF]'
        }`}
      >
        <div className="flex items-start gap-2.5">
          {/* Complete checkbox (Asistencia) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete(task.id);
            }}
            title={isPlayed ? 'Volver al banco' : 'Completar tarea (+1 Asistencia)'}
            aria-label={isPlayed ? 'Marcar como pendiente' : 'Completar tarea'}
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border-2 border-[#101820] transition ${
              isPlayed
                ? 'bg-[#438B45] text-[#F8F5E9]'
                : 'bg-[#F8F5E9] hover:bg-[#F4C542] dark:bg-[#1B2D42]'
            }`}
          >
            {isPlayed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p
                className={`truncate text-sm font-bold ${
                  isPlayed
                    ? 'text-[#102A43]/55 line-through dark:text-[#F8F5E9]/45'
                    : 'text-[#102A43] dark:text-[#F8F5E9]'
                }`}
              >
                {task.title}
              </p>

              {isPitch && (
                <span className="font-pixel-sub inline-flex shrink-0 items-center gap-1 border border-[#101820] bg-[#F4C542] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#101820]">
                  <PixelJersey number={jerseyNumber} className="h-3.5 w-3.5" />
                  En cancha
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-[10px] font-bold ${TAG_STYLES[task.tag].badge}`}
                >
                  <span className={`h-1.5 w-1.5 ${TAG_STYLES[task.tag].dot}`} />
                  {task.tag}
                </span>
                {!isPitch && !isPlayed && (
                  <span className="font-pixel-sub text-[9px] uppercase text-[#102A43]/55 dark:text-[#98C8F2]/65">
                    Clic para titular
                  </span>
                )}
              </div>

              <div
                className="flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                {!isPlayed && (
                  <button
                    type="button"
                    onClick={() => onUpdateEstimate(task.id, -1)}
                    disabled={task.estimatedPomodoros <= 1}
                    title="Restar Pomodoro estimado"
                    className="flex h-5 w-5 items-center justify-center border border-[#102A43]/30 bg-[#EFE9D5] text-[#102A43] opacity-75 hover:opacity-100 disabled:opacity-25 dark:border-[#243B55] dark:bg-[#1B2D42] dark:text-[#F8F5E9]"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                )}

                <span className="font-mono-num flex items-center gap-1 border border-[#102A43]/40 bg-[#102A43] px-2 py-0.5 text-[11px] font-bold text-[#F4C542] dark:border-[#243B55] dark:bg-[#0B1219]">
                  <PixelBall className="h-3 w-3" />
                  {task.completedPomodoros}/{task.estimatedPomodoros}
                </span>

                {!isPlayed && (
                  <button
                    type="button"
                    onClick={() => onUpdateEstimate(task.id, 1)}
                    title="Sumar Pomodoro estimado"
                    className="flex h-5 w-5 items-center justify-center border border-[#102A43]/30 bg-[#EFE9D5] text-[#102A43] opacity-75 hover:opacity-100 dark:border-[#243B55] dark:bg-[#1B2D42] dark:text-[#F8F5E9]"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  title="Sacar de la planilla"
                  aria-label="Eliminar tarea"
                  className="ml-1 flex h-6 w-6 items-center justify-center border border-transparent text-[#102A43]/50 transition hover:border-[#D63031] hover:bg-[#D63031] hover:text-[#F8F5E9] dark:text-[#98C8F2]/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {task.completedPomodoros > 0 && (
              <div className="mt-2 h-1.5 w-full border border-[#102A43]/40 bg-[#EFE9D5] dark:border-[#243B55] dark:bg-[#0B1219]">
                <div
                  className={`h-full transition-all duration-300 ${
                    isPlayed ? 'bg-[#438B45]' : 'bg-[#74ACDF]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="retro-card flex h-full flex-col overflow-hidden">
      {/* Coach's Clipboard Header */}
      <div className="border-b-3 border-[#101820] bg-[#102A43] px-4 py-3 text-[#F8F5E9]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center border-2 border-[#101820] bg-[#F4C542] text-[#101820]">
              <ClipboardList className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-pixel text-xs uppercase tracking-wide text-[#F8F5E9]">
                El Plantel
              </h2>
              <p className="text-[11px] text-[#98C8F2]">
                Planilla del DT · {pendingTasks.length} por jugar
                {remainingPomodoros > 0
                  ? ` · ~${formatDurationShort(remainingSeconds)}`
                  : ' · ¡Todo liquidado!'}
              </p>
            </div>
          </div>

          <div className="inline-flex border-2 border-[#243B55] bg-[#0B1219] p-0.5 text-[10px]">
            {(
              [
                { id: 'all', label: 'Todo' },
                { id: 'pending', label: `Banco (${pendingTasks.length})` },
                { id: 'completed', label: `Jugado (${completedTasks.length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`font-pixel-sub px-2 py-1 font-bold uppercase transition ${
                  filter === f.id
                    ? 'bg-[#74ACDF] text-[#101820]'
                    : 'text-[#98C8F2]/75 hover:text-[#F8F5E9]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="arg-ribbon h-1.5 w-full border-b-2 border-[#101820]" />

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        {/* Add Task Form */}
        <form onSubmit={handleSubmit} className="retro-inset mb-4 p-3">
          <label className="font-pixel-sub mb-1.5 block text-[10px] font-bold uppercase text-[#102A43]/70 dark:text-[#98C8F2]">
            Convocar nueva tarea a la planilla
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: Liquidar Unidad 4 de Algoritmos..."
            className="w-full border-2 border-[#102A43]/30 bg-[#F8F5E9] px-3 py-2 text-sm font-medium text-[#102A43] placeholder-[#102A43]/45 outline-none focus:border-[#74ACDF] dark:border-[#243B55] dark:bg-[#152232] dark:text-[#F8F5E9] dark:placeholder-[#98C8F2]/45"
          />

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            {/* Categories */}
            <div className="flex flex-wrap items-center gap-1">
              {TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`border px-2 py-0.5 text-[11px] font-bold transition ${
                    tag === t
                      ? `${TAG_STYLES[t].badge} shadow-[2px_2px_0px_#101820]`
                      : 'border-transparent text-[#102A43]/65 hover:border-[#102A43]/30 dark:text-[#98C8F2]/70'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1 border-2 border-[#102A43] bg-[#F8F5E9] px-1.5 py-0.5 dark:border-[#243B55] dark:bg-[#152232]"
                title="Goles / Pomodoros estimados"
              >
                <PixelBall className="h-3.5 w-3.5" />
                <button
                  type="button"
                  onClick={() => setEstimate((n) => Math.max(1, n - 1))}
                  className="px-1 text-[#102A43] hover:text-[#D63031] dark:text-[#F8F5E9]"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="font-mono-num min-w-5 text-center text-xs font-bold text-[#102A43] dark:text-[#F4C542]">
                  {estimate}
                </span>
                <button
                  type="button"
                  onClick={() => setEstimate((n) => Math.min(16, n + 1))}
                  className="px-1 text-[#102A43] hover:text-[#438B45] dark:text-[#F8F5E9]"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>

              <button
                type="submit"
                disabled={!title.trim()}
                className="arcade-btn font-pixel-sub flex items-center gap-1 bg-[#438B45] px-3 py-1.5 text-[11px] font-bold uppercase text-[#F8F5E9]"
              >
                <Plus className="h-3.5 w-3.5" />
                Convocar
              </button>
            </div>
          </div>
        </form>

        {/* All Tasks Done Victory Banner */}
        {allCleared && (
          <div className="mb-3 flex items-center gap-3 border-2 border-[#101820] bg-[#F4C542] px-3.5 py-2.5 text-[#101820] shadow-[3px_3px_0px_#101820]">
            <PixelTrophy className="h-7 w-7 shrink-0" />
            <div>
              <p className="font-pixel-sub text-xs font-bold uppercase">
                ¡Planilla liquidada! Levantás la Copa
              </p>
              <p className="text-[11px] font-medium">
                La pelota no se mancha. Completaste todas las tareas convocadas.
              </p>
            </div>
          </div>
        )}

        {/* Squad Sections */}
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#102A43]/30 py-12 text-center dark:border-[#243B55]">
              <PixelBall className="mb-2 h-8 w-8 opacity-60" />
              <p className="font-pixel-sub text-xs font-bold uppercase text-[#102A43]/70 dark:text-[#98C8F2]">
                Vestuario vacío
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#102A43]/60 dark:text-[#F8F5E9]/55">
                Convocá tu primera tarea arriba y mandala a la cancha para empezar el partido.
              </p>
            </div>
          ) : (
            <>
              {/* 1. EN CANCHA */}
              {filter !== 'completed' && activeTask && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-pixel-sub flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#438B45] dark:text-[#7ED180]">
                      <span className="inline-block h-2 w-2 bg-[#438B45]" />
                      En cancha (Titular)
                    </span>
                  </div>
                  {renderTaskRow(activeTask, 'pitch')}
                </div>
              )}

              {/* 2. EN EL BANCO */}
              {filter !== 'completed' && benchTasks.length > 0 && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-pixel-sub flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#102A43]/70 dark:text-[#98C8F2]">
                      <span className="inline-block h-2 w-2 bg-[#F4C542]" />
                      En el banco ({benchTasks.length})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {benchTasks.map((t) => renderTaskRow(t, 'bench'))}
                  </div>
                </div>
              )}

              {/* 3. PARTIDO JUGADO */}
              {filter !== 'pending' && completedTasks.length > 0 && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-pixel-sub flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#102A43]/55 dark:text-[#94A3B8]">
                      <span className="inline-block h-2 w-2 bg-[#74ACDF]" />
                      Partido jugado · Asistencias ({completedTasks.length})
                    </span>
                    <button
                      type="button"
                      onClick={onClearCompleted}
                      className="font-pixel-sub text-[10px] font-bold uppercase text-[#D63031] hover:underline"
                    >
                      Limpiar
                    </button>
                  </div>
                  <div className="space-y-2">
                    {completedTasks.map((t) => renderTaskRow(t, 'played'))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
