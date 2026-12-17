import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { Settings, Task } from '../types';
import { CareerStats, formatDurationShort } from '../utils/stats';
import { DiezPose, drawDiezPortraitToCanvas } from '../game/sprites';

interface NewspaperModalProps {
  isOpen: boolean;
  stats: CareerStats;
  tasks: Task[];
  settings: Settings;
  onClose: () => void;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      linesDrawn++;
      if (linesDrawn >= maxLines) return curY;
      line = words[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line && linesDrawn < maxLines) {
    ctx.fillText(line, x, curY);
  }
  return curY;
}

export const NewspaperModal: React.FC<NewspaperModalProps> = ({
  isOpen,
  stats,
  tasks,
  settings,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [variant, setVariant] = useState(0);

  const playerUpper = (settings.playerName || 'EL DIEZ').toUpperCase();
  const goals = stats.todayGoals;
  const conceded = stats.todayConceded;
  const completedTodayTitles = tasks
    .filter((t) => t.completed)
    .slice(0, 2)
    .map((t) => t.title);

  const buildCopy = useCallback(
    (seed: number) => {
      const noShow = goals === 0 && stats.todaySeconds === 0;
      if (noShow) {
        const excuses = [
          'Se desconocen los motivos. Se lo habría visto jugando al FIFA y cebando mates sin abrir un solo PDF.',
          'Fuentes cercanas al cuerpo técnico aseguran que dijo "en cinco arranco" a las 14:00.',
          'Inglaterra ganó los puntos en el escritorio. La hinchada exige concentración urgente.',
        ];
        return {
          isAFAStatement: true,
          kicker: 'EDICIÓN EXTRA • COMUNICADO OFICIAL DE LA AFA',
          headline: `${playerUpper} NO SE PRESENTÓ`,
          body: `La Asociación del Fútbol Argentino informa que ${settings.playerName} ha decidido no presentarse al encuentro correspondiente a la fecha de hoy. ${excuses[seed % excuses.length]}`,
          quote: '"Mañana arranco en serio, lo juro por el Diego", habría declarado por WhatsApp.',
          rating: 'S/C',
          pose: 'mate' as DiezPose,
        };
      }

      const diff = goals - conceded;
      const headlinesHigh = [
        `${playerUpper} CÓSMICO`,
        `BAILE HISTÓRICO DE ${playerUpper}`,
        `INGLATERRA PIDE PIEDAD`,
      ];
      const headlinesWin = [
        `${playerUpper} LA ROMPIÓ TODA`,
        `TRIUNFAZO CELESTE Y BLANCO`,
        `LA CÁTEDRA, DE RODILLAS`,
      ];
      const headlinesTough = [
        `PARTIDO BRAVO EN EL AZTECA`,
        `A REMONTAR CON EL CORAZÓN`,
        `DURO TRÁMITE PARA ${playerUpper}`,
      ];

      const quotes = [
        '"Ahora me voy a tomar unos mates", declaró la figura del encuentro.',
        '"La productividad es lo más lindo que hay. Que la sigan estudiando", tiró en zona mixta.',
        '"Esto es para toda la banda que me bancó en el grupo de la facu", emocionado.',
        '"Jugué con el termo abajo del brazo y no me pudieron parar", sentenció el crack.',
      ];

      const headline =
        goals >= 5
          ? headlinesHigh[seed % headlinesHigh.length]
          : diff >= 0
          ? headlinesWin[seed % headlinesWin.length]
          : headlinesTough[seed % headlinesTough.length];

      const taskSnippet =
        completedTodayTitles.length > 0
          ? `Liquidó "${completedTodayTitles[0]}"${
              stats.todayTasksCompleted > 1
                ? ` y sumó ${stats.todayTasksCompleted} asistencias`
                : ''
            }`
          : `Mantuvo el arco inglés bajo asedio constante`;

      const body = `El crack de ${settings.playerOrigin} tuvo una jornada memorable. ${taskSnippet} y dejó en el camino a ${goals * 4} ingleses a puro foco.`;

      const rawRating = Math.min(10, Math.max(4, 6 + goals * 0.75 + stats.todayTasksCompleted * 0.4 - conceded * 0.8));
      const rating = rawRating >= 9.9 ? '10' : rawRating.toFixed(1).replace('.', ',');

      const pose: DiezPose =
        goals >= settings.dailyGoalTarget
          ? 'trophy'
          : diff >= 0
          ? 'celebrate_1'
          : 'mate';

      return {
        isAFAStatement: false,
        kicker: `EDICIÓN ESPECIAL • ${settings.playerOrigin.toUpperCase()} EN LLAMAS`,
        headline,
        body,
        quote: quotes[seed % quotes.length],
        rating,
        pose,
      };
    },
    [
      goals,
      conceded,
      stats.todaySeconds,
      stats.todayTasksCompleted,
      playerUpper,
      settings.playerName,
      settings.playerOrigin,
      settings.dailyGoalTarget,
      completedTodayTitles,
    ]
  );

  const renderNewspaper = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    const copy = buildCopy(variant);
    const todayStr = new Date().toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    // 1. Newsprint warm paper background
    ctx.fillStyle = '#F5EEDC';
    ctx.fillRect(0, 0, W, H);

    // Subtle vintage paper grain dots
    ctx.fillStyle = 'rgba(16, 42, 67, 0.04)';
    for (let y = 0; y < H; y += 14) {
      for (let x = (y % 28 === 0 ? 0 : 7); x < W; x += 28) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Outer double newsprint border
    ctx.strokeStyle = '#102A43';
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.lineWidth = 3;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    // 2. MASTHEAD: EL POMODEPORTIVO
    ctx.fillStyle = '#102A43';
    ctx.fillRect(68, 70, W - 136, 178);

    // Argentine ribbon inside masthead
    ctx.fillStyle = '#74ACDF';
    ctx.fillRect(68, 70, W - 136, 16);
    ctx.fillStyle = '#F8F5E9';
    ctx.fillRect(68, 86, W - 136, 12);
    ctx.fillStyle = '#74ACDF';
    ctx.fillRect(68, 98, W - 136, 16);

    ctx.fillStyle = '#F8F5E9';
    ctx.font = 'bold 48px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EL POMODEPORTIVO', W / 2, 168);

    ctx.fillStyle = '#F4C542';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.fillText('DIARIO OFICIAL DE LA CONCENTRACIÓN ARGENTINA • AÑO \'86', W / 2, 224);

    // Date & Price strip
    ctx.fillStyle = '#102A43';
    ctx.fillRect(68, 258, W - 136, 4);
    ctx.font = '700 22px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(todayStr.toUpperCase(), 74, 286);
    ctx.textAlign = 'right';
    ctx.fillText('PRECIO: 1 MATE AMARGO', W - 74, 286);
    ctx.fillRect(68, 306, W - 136, 4);

    // 3. KICKER & GIANT HEADLINE
    ctx.fillStyle = copy.isAFAStatement ? '#D63031' : '#74ACDF';
    ctx.fillRect(68, 328, W - 136, 52);
    ctx.fillStyle = copy.isAFAStatement ? '#F8F5E9' : '#101820';
    ctx.font = 'bold 24px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(copy.kicker, W / 2, 356);

    ctx.fillStyle = '#101820';
    ctx.font = 'bold 54px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const headlineBottom = wrapText(ctx, copy.headline, W / 2, 462, W - 150, 74, 3);

    // 4. SCOREBOARD BANNER
    const scoreY = headlineBottom + 56;
    ctx.fillStyle = '#101820';
    ctx.fillRect(68, scoreY, W - 136, 134);
    ctx.strokeStyle = '#F4C542';
    ctx.lineWidth = 6;
    ctx.strokeRect(74, scoreY + 6, W - 148, 122);

    // Pixel Argentina Flag on left
    const flY = scoreY + 37;
    ctx.fillStyle = '#74ACDF';
    ctx.fillRect(108, flY, 90, 20);
    ctx.fillStyle = '#F8F5E9';
    ctx.fillRect(108, flY + 20, 90, 20);
    ctx.fillStyle = '#74ACDF';
    ctx.fillRect(108, flY + 40, 90, 20);
    ctx.fillStyle = '#F4C542';
    ctx.fillRect(146, flY + 24, 14, 12);

    // Pixel England Flag on right
    ctx.fillStyle = '#F8F5E9';
    ctx.fillRect(W - 198, flY, 90, 60);
    ctx.fillStyle = '#D63031';
    ctx.fillRect(W - 159, flY, 12, 60);
    ctx.fillRect(W - 198, flY + 24, 90, 12);

    ctx.fillStyle = '#74ACDF';
    ctx.font = 'bold 30px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`ARG ${goals} - ${conceded} ING`, W / 2, scoreY + 72);

    // 5. PIXEL PHOTOGRAPH FRAME (Hero Illustration)
    const photoY = scoreY + 162;
    const photoH = 440;
    ctx.fillStyle = '#102A43';
    ctx.fillRect(68, photoY, W - 136, photoH);

    // Draw crisp 16-bit stadium photo scene inside frame
    ctx.save();
    ctx.beginPath();
    ctx.rect(80, photoY + 12, W - 160, photoH - 24);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;

    // Sky + stadium stripes
    ctx.fillStyle = '#74ACDF';
    ctx.fillRect(80, photoY + 12, W - 160, 150);
    ctx.fillStyle = '#243B55';
    ctx.fillRect(80, photoY + 140, W - 160, 95);
    // Pixel crowd dots in photo
    const cColors = ['#74ACDF', '#F8F5E9', '#F4C542', '#102A43'];
    for (let cx = 92; cx < W - 92; cx += 18) {
      for (let row = 0; row < 3; row++) {
        ctx.fillStyle = cColors[(cx + row) % cColors.length];
        ctx.fillRect(cx, photoY + 152 + row * 24, 12, 16);
      }
    }
    // Ad strip
    ctx.fillStyle = '#101820';
    ctx.fillRect(80, photoY + 225, W - 160, 28);
    ctx.fillStyle = '#F4C542';
    ctx.font = 'bold 14px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('YERBA LA REGULARIDAD  •  ALFAJORES EL RECUPERATORIO', W / 2, photoY + 240);

    // Pitch stripes
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#438B45' : '#32733C';
      ctx.fillRect(80 + i * 94, photoY + 253, 95, 180);
    }
    ctx.fillStyle = '#F8F5E9';
    ctx.fillRect(80, photoY + 266, W - 160, 6);

    // Big crisp El Diez sprite in center of newspaper photo!
    drawDiezPortraitToCanvas(ctx, copy.pose, W / 2 - 98, photoY + 135, 14);

    // Confetti in photo if Argentina won
    if (!copy.isAFAStatement && goals > 0) {
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#F4C542' : i % 2 === 0 ? '#74ACDF' : '#F8F5E9';
        const px = 100 + ((i * 73) % (W - 200));
        const py = photoY + 30 + ((i * 47) % 340);
        ctx.fillRect(px, py, 10, 10);
      }
    }
    ctx.restore();

    // Photo caption bar
    ctx.fillStyle = '#101820';
    ctx.fillRect(68, photoY + photoH, W - 136, 42);
    ctx.fillStyle = '#F8F5E9';
    ctx.font = '600 20px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      copy.isAFAStatement
        ? `Archivo: ${settings.playerName} calentando la pava en vez de entrar a la cancha.`
        : `Postales del Azteca: ${settings.playerName} (#${settings.jerseyNumber}) en plena exhibición.`,
      W / 2,
      photoY + photoH + 22
    );

    // 6. CHRONICLE TEXT
    const textY = photoY + photoH + 92;
    ctx.fillStyle = '#101820';
    ctx.font = '700 32px Inter, sans-serif';
    ctx.textAlign = 'left';
    const bodyEndY = wrapText(ctx, copy.body, 82, textY, W - 164, 46, 5);

    // 7. STATS BOX + PLAYER SCORE BADGE
    const statsBoxY = Math.min(1445, Math.max(bodyEndY + 34, 1360));
    ctx.fillStyle = '#EFE9D5';
    ctx.fillRect(68, statsBoxY, W - 136, 196);
    ctx.strokeStyle = '#102A43';
    ctx.lineWidth = 5;
    ctx.strokeRect(68, statsBoxY, W - 136, 196);

    // Left stats lines
    ctx.fillStyle = '#102A43';
    ctx.font = 'bold 20px "Silkscreen", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SÍNTESIS DEL ENCUENTRO', 96, statsBoxY + 38);

    ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText(`Tiempo de concentración: ${formatDurationShort(stats.todaySeconds)}`, 96, statsBoxY + 88);
    ctx.fillText(`Tareas completadas: ${stats.todayTasksCompleted}`, 96, statsBoxY + 128);
    ctx.fillText(`Racha invicta: ${stats.currentStreak} días`, 96, statsBoxY + 166);

    // Right rating stamp (like Olé / El Gráfico)
    ctx.fillStyle = '#F4C542';
    ctx.fillRect(W - 292, statsBoxY + 20, 196, 156);
    ctx.strokeStyle = '#101820';
    ctx.lineWidth = 6;
    ctx.strokeRect(W - 292, statsBoxY + 20, 196, 156);

    ctx.fillStyle = '#101820';
    ctx.font = 'bold 18px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PUNTAJE', W - 194, statsBoxY + 56);
    ctx.font = 'bold 48px "Press Start 2P", monospace';
    ctx.fillText(copy.rating, W - 194, statsBoxY + 126);

    // 8. POST-MATCH QUOTE & FOOTER
    const quoteY = statsBoxY + 236;
    ctx.fillStyle = '#102A43';
    ctx.font = 'italic 700 25px Inter, sans-serif';
    ctx.textAlign = 'center';
    wrapText(ctx, copy.quote, W / 2, quoteY, W - 160, 34, 2);

    // Footer bar
    ctx.fillStyle = '#102A43';
    ctx.fillRect(68, H - 116, W - 136, 52);
    ctx.fillStyle = '#F4C542';
    ctx.font = 'bold 15px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('POMODIEGO • LA PRODUCTIVIDAD ES LO MÁS LINDO', W / 2, H - 89);
  }, [buildCopy, variant, goals, conceded, settings.playerName, settings.jerseyNumber, stats.todaySeconds, stats.todayTasksCompleted, stats.currentStreak]);

  useEffect(() => {
    if (!isOpen) return;
    // Wait briefly for web fonts if needed, then draw
    renderNewspaper();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => renderNewspaper()).catch(() => {});
    }
  }, [isOpen, renderNewspaper]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    const dateSlug = new Date().toISOString().slice(0, 10);
    link.download = `el-pomodeportivo-${dateSlug}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101820]/80 p-4"
      onClick={onClose}
    >
      <div
        className="retro-card flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-3 border-[#101820] bg-[#102A43] px-5 py-3 text-[#F8F5E9]">
          <div>
            <h2 className="font-pixel text-xs uppercase text-[#F4C542]">
              El PomoDeportivo
            </h2>
            <p className="text-[11px] text-[#98C8F2]">
              Portada lista para Instagram Stories (1080 × 1920 PNG)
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

        <div className="flex flex-1 items-center justify-center overflow-y-auto bg-[#101820]/15 p-4 dark:bg-[#0B1219]">
          <canvas
            ref={canvasRef}
            width={1080}
            height={1920}
            className="max-h-[64vh] w-auto border-3 border-[#101820] shadow-[6px_6px_0px_#101820]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-3 border-[#101820] bg-[#EFE9D5] px-5 py-3 dark:bg-[#0E1824]">
          <button
            type="button"
            onClick={() => setVariant((v) => v + 1)}
            className="arcade-btn font-pixel-sub flex items-center gap-1.5 bg-[#F8F5E9] px-3 py-2 text-xs font-bold uppercase text-[#102A43] dark:bg-[#1B2D42] dark:text-[#F8F5E9]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Otro titular
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="arcade-btn font-pixel-sub flex items-center gap-2 bg-[#438B45] px-4 py-2 text-xs font-bold uppercase text-[#F8F5E9]"
          >
            <Download className="h-4 w-4" />
            Descargar PNG (1080×1920)
          </button>
        </div>
      </div>
    </div>
  );
};
