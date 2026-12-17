import React, { useEffect, useRef } from 'react';
import {
  AnimationIntensity,
  GoalCelebration,
  SessionPhase,
  ThemeMode,
  TimerMode,
} from '../types';
import {
  DiezPose,
  drawBall,
  drawElDiez,
  drawEnglandPlayer,
  drawKeeper,
  drawReferee,
} from '../game/sprites';
import { PITCH_SPONSORS } from '../utils/commentary';

interface MatchPitchProps {
  mode: TimerMode;
  phase: SessionPhase;
  isRunning: boolean;
  progress: number; // 0..1 within current focus block (or 0..1 in break)
  hasStartedCurrentFocus: boolean;
  celebration: GoalCelebration | null;
  allTasksDoneToday: boolean;
  theme: ThemeMode;
  animationIntensity: AnimationIntensity;
  minimalFocusMode: boolean;
  playerJersey: number;
  onDismissCelebration: () => void;
}

const W = 360;
const H = 208;

// Pitch geometry constants
const SKY_H = 26;
const STAND_H = 38;
const AD_Y = SKY_H + STAND_H; // 64
const AD_H = 14;
const PITCH_TOP = AD_Y + AD_H; // 78
const PITCH_BOTTOM = H - 10; // 198
const PITCH_H = PITCH_BOTTOM - PITCH_TOP; // 120
const PITCH_MID_Y = Math.round(PITCH_TOP + PITCH_H * 0.54);

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
}

interface FanDot {
  x: number;
  y: number;
  shirt: string;
  skin: string;
  phaseOffset: number;
}

// Deterministic crowd layout
const CROWD_FANS: FanDot[] = (() => {
  const fans: FanDot[] = [];
  const shirts = ['#74ACDF', '#F8F5E9', '#74ACDF', '#102A43', '#74ACDF', '#F4C542', '#F8F5E9'];
  const skins = ['#E8B288', '#F2C6A0', '#C98E63'];
  let seed = 1986;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let row = 0; row < 3; row++) {
    const y = SKY_H + 7 + row * 10;
    for (let x = 6; x < W - 6; x += 7) {
      if (rand() < 0.08) continue; // slight natural gaps
      fans.push({
        x: x + Math.round((rand() - 0.5) * 2),
        y,
        shirt: shirts[Math.floor(rand() * shirts.length)],
        skin: skins[Math.floor(rand() * skins.length)],
        phaseOffset: rand() * Math.PI * 2,
      });
    }
  }
  return fans;
})();

const DEFENDERS = [
  { threshold: 0.2, x: 192, y: PITCH_MID_Y - 15 },
  { threshold: 0.4, x: 224, y: PITCH_MID_Y + 13 },
  { threshold: 0.6, x: 256, y: PITCH_MID_Y - 12 },
  { threshold: 0.8, x: 286, y: PITCH_MID_Y + 9 },
];

export const MatchPitch: React.FC<MatchPitchProps> = ({
  phase,
  isRunning,
  progress,
  hasStartedCurrentFocus,
  celebration,
  allTasksDoneToday,
  theme,
  animationIntensity,
  minimalFocusMode,
  playerJersey,
  onDismissCelebration,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRef = useRef<ConfettiPiece[]>([]);
  const celebrationStartRef = useRef<number>(0);
  const celebrationStyleRef = useRef<'fist' | 'knee_slide'>('fist');

  // Spawn confetti when a celebration starts
  useEffect(() => {
    if (!celebration) {
      confettiRef.current = [];
      return;
    }
    celebrationStartRef.current = performance.now();
    celebrationStyleRef.current = Math.random() > 0.45 ? 'knee_slide' : 'fist';

    if (celebration.isAgainstArgentina) {
      confettiRef.current = [];
      return;
    }

    const palette = celebration.isHatTrick
      ? ['#74ACDF', '#F8F5E9', '#F4C542', '#F4C542']
      : ['#74ACDF', '#F8F5E9', '#74ACDF', '#F8F5E9', '#F4C542'];

    const pieces: ConfettiPiece[] = [];
    for (let i = 0; i < 65; i++) {
      pieces.push({
        x: Math.random() * W,
        y: -Math.random() * 70,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 0.9 + Math.random() * 1.6,
        color: palette[i % palette.length],
        size: Math.random() > 0.5 ? 3 : 2,
      });
    }
    confettiRef.current = pieces;
  }, [celebration]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastDraw = 0;

    const drawScene = (now: number) => {
      const targetInterval = animationIntensity === 'full' ? 42 : 90; // ~24fps retro feel / low CPU
      if (animationIntensity !== 'none' && now - lastDraw < targetInterval) {
        rafId = requestAnimationFrame(drawScene);
        return;
      }
      lastDraw = now;

      const t = animationIntensity === 'none' ? 0 : now / 1000;
      const calm = minimalFocusMode || animationIntensity === 'subtle' || animationIntensity === 'none';

      ctx.imageSmoothingEnabled = false;

      // 1. SKY & FLOODLIGHTS
      if (theme === 'dark') {
        ctx.fillStyle = '#0B1626';
        ctx.fillRect(0, 0, W, SKY_H);
        // Retro stars
        ctx.fillStyle = '#74ACDF';
        [24, 68, 132, 210, 294, 338].forEach((sx, idx) => {
          ctx.fillRect(sx, 4 + (idx % 3) * 5, 2, 2);
        });
        // Stadium floodlight towers
        [44, W - 56].forEach((fx) => {
          ctx.fillStyle = '#243B55';
          ctx.fillRect(fx + 4, 8, 4, 18);
          ctx.fillStyle = '#101820';
          ctx.fillRect(fx, 4, 12, 7);
          ctx.fillStyle = '#FFF5C0';
          ctx.fillRect(fx + 2, 5, 2, 2);
          ctx.fillRect(fx + 5, 5, 2, 2);
          ctx.fillRect(fx + 8, 5, 2, 2);
          ctx.fillRect(fx + 2, 8, 2, 2);
          ctx.fillRect(fx + 5, 8, 2, 2);
          ctx.fillRect(fx + 8, 8, 2, 2);
        });
      } else {
        // Sunny Mexico '86 sky
        ctx.fillStyle = '#74ACDF';
        ctx.fillRect(0, 0, W, SKY_H);
        ctx.fillStyle = '#97C5EB';
        ctx.fillRect(0, SKY_H - 9, W, 9);
        // Pixel sun
        ctx.fillStyle = '#F4C542';
        ctx.fillRect(W - 36, 4, 12, 12);
        ctx.fillStyle = '#FFF3B0';
        ctx.fillRect(W - 34, 6, 8, 8);
        // Slow drifting pixel clouds
        const cloudDrift = calm ? 0 : (t * 3) % (W + 60);
        ctx.fillStyle = '#F8F5E9';
        [30, 150, 250].forEach((baseX, idx) => {
          const cx = ((baseX + cloudDrift) % (W + 40)) - 20;
          const cy = 6 + (idx % 2) * 5;
          ctx.fillRect(Math.round(cx), cy, 22, 5);
          ctx.fillRect(Math.round(cx) + 4, cy - 3, 12, 4);
        });
      }

      // 2. TRIBUNAS (STANDS + CROWD + FLAGS)
      ctx.fillStyle = theme === 'dark' ? '#162436' : '#243B55';
      ctx.fillRect(0, SKY_H, W, STAND_H);
      // Tier concrete rows
      ctx.fillStyle = theme === 'dark' ? '#1E3147' : '#314D6B';
      ctx.fillRect(0, SKY_H + 12, W, 2);
      ctx.fillRect(0, SKY_H + 23, W, 2);
      ctx.fillRect(0, SKY_H + 34, W, 3);

      const crowdExcited = Boolean(celebration && !celebration.isAgainstArgentina) || allTasksDoneToday;
      const crowdJumpAmp =
        animationIntensity === 'none'
          ? 0
          : crowdExcited
          ? 3
          : calm
          ? 0
          : isRunning
          ? 1
          : 0.6;

      // Render fans
      if (!minimalFocusMode) {
        for (const fan of CROWD_FANS) {
          const bounce =
            crowdJumpAmp > 0
              ? Math.round(
                  Math.abs(Math.sin(t * (crowdExcited ? 10 : 3.2) + fan.phaseOffset)) *
                    crowdJumpAmp
                )
              : 0;
          const fy = fan.y - bounce;
          // Head
          ctx.fillStyle = fan.skin;
          ctx.fillRect(fan.x, fy, 3, 3);
          // Body
          ctx.fillStyle = fan.shirt;
          ctx.fillRect(fan.x - 1, fy + 3, 5, 4);
        }

        // Waving Argentine banners in stands
        const wave = calm ? 0 : Math.round(Math.sin(t * 5) * 1);
        [28, 124, 232, 314].forEach((bx, idx) => {
          const by = SKY_H + 4 + (idx % 2) * 11;
          ctx.fillStyle = '#F8F5E9';
          ctx.fillRect(bx, by, 2, 11); // flagpole
          ctx.fillStyle = '#74ACDF';
          ctx.fillRect(bx + 2, by + wave, 14, 3);
          ctx.fillStyle = '#F8F5E9';
          ctx.fillRect(bx + 2, by + 3 + wave, 14, 3);
          ctx.fillStyle = '#74ACDF';
          ctx.fillRect(bx + 2, by + 6 + wave, 14, 3);
          ctx.fillStyle = '#F4C542';
          ctx.fillRect(bx + 8, by + 4 + wave, 2, 2);
        });
      } else {
        // Minimal mode: calm dark terrace silhouette
        ctx.fillStyle = theme === 'dark' ? '#121E2C' : '#1D334A';
        ctx.fillRect(0, SKY_H + 4, W, STAND_H - 4);
      }

      // 3. AD BOARDS (Fictional funny Argentine sponsors with clean per-board clipping)
      ctx.fillStyle = '#101820';
      ctx.fillRect(0, AD_Y, W, AD_H);

      const boardW = 178;
      const totalStrip = PITCH_SPONSORS.length * boardW;
      const scrollX = calm ? 0 : Math.floor((t * 14) % totalStrip);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, AD_Y + 1, W, AD_H - 2);
      ctx.clip();

      for (let rep = 0; rep < 2; rep++) {
        PITCH_SPONSORS.forEach((sp, idx) => {
          const x = idx * boardW + rep * totalStrip - scrollX;
          if (x + boardW < 0 || x > W) return;
          ctx.save();
          ctx.beginPath();
          ctx.rect(x + 2, AD_Y + 2, boardW - 4, AD_H - 4);
          ctx.clip();
          ctx.fillStyle = sp.bg;
          ctx.fillRect(x + 2, AD_Y + 2, boardW - 4, AD_H - 4);
          ctx.fillStyle = sp.fg;
          ctx.font = 'bold 5.5px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sp.text, x + boardW / 2, AD_Y + AD_H / 2 + 0.5);
          ctx.restore();
        });
      }
      ctx.restore();

      // 4. PITCH GRASS STRIPES
      const stripeCount = 12;
      const stripeW = W / stripeCount;
      for (let i = 0; i < stripeCount; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#438B45' : '#32733C';
        ctx.fillRect(Math.floor(i * stripeW), PITCH_TOP, Math.ceil(stripeW), H - PITCH_TOP);
      }

      // Subtle darker touchline margin at bottom
      ctx.fillStyle = '#296032';
      ctx.fillRect(0, PITCH_BOTTOM, W, H - PITCH_BOTTOM);

      // 5. PITCH REGULATION LINES (slightly elevated perspective)
      ctx.strokeStyle = '#F8F5E9';
      ctx.fillStyle = '#F8F5E9';
      ctx.lineWidth = 2;

      const leftTopX = 24;
      const rightTopX = W - 24;
      const leftBotX = 10;
      const rightBotX = W - 10;

      // Outer touchlines & goal lines
      ctx.beginPath();
      ctx.moveTo(leftTopX, PITCH_TOP + 6);
      ctx.lineTo(rightTopX, PITCH_TOP + 6);
      ctx.lineTo(rightBotX, PITCH_BOTTOM - 2);
      ctx.lineTo(leftBotX, PITCH_BOTTOM - 2);
      ctx.closePath();
      ctx.stroke();

      // Halfway line
      ctx.beginPath();
      ctx.moveTo(W / 2, PITCH_TOP + 6);
      ctx.lineTo(W / 2, PITCH_BOTTOM - 2);
      ctx.stroke();

      // Center circle (oval for perspective)
      ctx.beginPath();
      ctx.ellipse(W / 2, PITCH_MID_Y, 22, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(W / 2 - 2, PITCH_MID_Y - 1, 4, 3);

      // Left penalty area (Argentina)
      ctx.beginPath();
      ctx.moveTo(19, PITCH_MID_Y - 30);
      ctx.lineTo(62, PITCH_MID_Y - 30);
      ctx.lineTo(58, PITCH_MID_Y + 32);
      ctx.lineTo(14, PITCH_MID_Y + 32);
      ctx.stroke();

      // Right penalty area (England - target!)
      ctx.beginPath();
      ctx.moveTo(W - 19, PITCH_MID_Y - 30);
      ctx.lineTo(W - 68, PITCH_MID_Y - 30);
      ctx.lineTo(W - 64, PITCH_MID_Y + 32);
      ctx.lineTo(W - 14, PITCH_MID_Y + 32);
      ctx.stroke();

      // Right 6-yard box
      ctx.beginPath();
      ctx.moveTo(W - 17, PITCH_MID_Y - 16);
      ctx.lineTo(W - 38, PITCH_MID_Y - 16);
      ctx.lineTo(W - 36, PITCH_MID_Y + 18);
      ctx.lineTo(W - 15, PITCH_MID_Y + 18);
      ctx.stroke();

      // Penalty spot right
      ctx.fillRect(W - 52, PITCH_MID_Y, 3, 2);

      // Corner flags (tiny celeste/white flags)
      [
        [leftTopX, PITCH_TOP + 6],
        [rightTopX, PITCH_TOP + 6],
      ].forEach(([cx, cy]) => {
        ctx.fillStyle = '#F8F5E9';
        ctx.fillRect(cx, cy - 8, 1, 8);
        ctx.fillStyle = '#F4C542';
        ctx.fillRect(cx + 1, cy - 8, 4, 3);
      });

      // 6. GOALS WITH ANIMATED NETS
      const celebElapsed = celebration ? (now - celebrationStartRef.current) / 1000 : 0;
      const rightNetShake =
        celebration && !celebration.isAgainstArgentina && celebElapsed > 0.75 && celebElapsed < 2.2
          ? Math.round(Math.sin(celebElapsed * 35) * 3)
          : 0;
      const leftNetShake =
        celebration && celebration.isAgainstArgentina && celebElapsed > 0.75 && celebElapsed < 2.2
          ? Math.round(Math.sin(celebElapsed * 35) * 3)
          : 0;

      // Left goal (Argentina)
      const drawGoal = (side: 'left' | 'right', shake: number) => {
        const goalTop = PITCH_MID_Y - 22;
        const goalH = 38;
        const gx = side === 'left' ? 4 : W - 20;
        const depth = 14;

        // Net fill
        ctx.fillStyle = 'rgba(248, 245, 233, 0.22)';
        ctx.fillRect(gx + (side === 'right' ? shake : -shake), goalTop, depth, goalH);

        // Net grid lines
        ctx.fillStyle = 'rgba(248, 245, 233, 0.55)';
        for (let ny = goalTop + 4; ny < goalTop + goalH; ny += 5) {
          ctx.fillRect(gx + (side === 'right' ? shake : -shake), ny, depth, 1);
        }
        for (let nx = gx + 3; nx < gx + depth; nx += 4) {
          ctx.fillRect(nx + (side === 'right' ? shake : -shake), goalTop, 1, goalH);
        }

        // Solid goalposts
        ctx.fillStyle = '#F8F5E9';
        const postX = side === 'left' ? gx + depth : gx;
        ctx.fillRect(postX, goalTop - 1, 3, goalH + 2); // vertical front post
        ctx.fillRect(gx, goalTop - 1, depth + 3, 3); // crossbar
        ctx.fillStyle = '#101820';
        ctx.fillRect(postX + (side === 'left' ? 3 : -1), goalTop, 1, goalH);
      };

      drawGoal('left', leftNetShake);
      drawGoal('right', rightNetShake);

      // 7. REFEREE (tracks play near top of midfield)
      const refX = Math.round(130 + progress * 90);
      const refY = PITCH_TOP + 12;
      const refPose = celebration || (!isRunning && hasStartedCurrentFocus) ? 'signal' : 'stand';
      drawReferee(ctx, refPose, refX, refY, 1);

      // 8. CHARACTERS & MATCH LOGIC
      const ballFrame = animationIntensity === 'none' ? 0 : Math.floor(t * 7) % 2;

      if (celebration && celebration.isAgainstArgentina) {
        // ENGLAND SCORES ON ABANDON (counter-attack to left goal)
        const shotT = Math.min(1, celebElapsed / 0.9);
        const engX = 110 - shotT * 45;
        const engY = PITCH_MID_Y - 6;
        drawEnglandPlayer(ctx, shotT < 0.8 ? 'run' : 'guard', engX, engY, 1, true);
        // Ball flying into Argentina's left goal
        const ballX = shotT < 0.5 ? engX - 6 : 65 - ((shotT - 0.5) / 0.5) * 56;
        const ballY = PITCH_MID_Y + 2 - Math.sin(shotT * Math.PI) * 10;
        drawBall(ctx, ballX, ballY, ballFrame, 1);
        // El Diez shaking head near midfield
        drawElDiez(ctx, 'idle', 165, PITCH_MID_Y - 4, 1, true);
        // English keeper watching from right
        drawKeeper(ctx, 'stand', W - 36, PITCH_MID_Y - 10, 1);
      } else if (celebration) {
        // ARGENTINA GOAL CELEBRATION!
        const shotPhase = Math.min(1, celebElapsed / 0.95);
        const isGoalScored = celebElapsed >= 0.85;

        // Fallen English defenders
        DEFENDERS.forEach((def, idx) => {
          if (celebration.goalType === 'own_goal' && idx === 3) return;
          drawEnglandPlayer(ctx, 'fallen', def.x, def.y, 1);
        });

        // Keeper dives right as shot hits
        const keeperPose = celebElapsed > 0.55 ? 'dive' : 'stand';
        const keeperY = celebElapsed > 0.55 ? PITCH_MID_Y - 2 : PITCH_MID_Y - 12;
        drawKeeper(ctx, keeperPose, W - 36, keeperY, 1);

        // El Diez + Ball choreography by Goal Type
        if (!isGoalScored) {
          let diezX = 286;
          let diezY = PITCH_MID_Y - 10;
          let diezPose: DiezPose = 'kick';
          let bx = 298 + shotPhase * 46;
          let by = PITCH_MID_Y + 2 - Math.sin(shotPhase * Math.PI) * 16;

          switch (celebration.goalType) {
            case 'midfield': {
              diezX = 180;
              diezPose = 'kick';
              bx = 194 + shotPhase * 150;
              by = PITCH_MID_Y + 2 - Math.sin(shotPhase * Math.PI) * 44;
              break;
            }
            case 'bicycle': {
              diezX = 282;
              diezY = PITCH_MID_Y - 18 - Math.sin(shotPhase * Math.PI) * 10;
              diezPose = 'jump';
              bx = 294 + shotPhase * 52;
              by = PITCH_MID_Y - 8 - Math.sin(shotPhase * Math.PI) * 18;
              break;
            }
            case 'header': {
              diezX = 288;
              diezY = PITCH_MID_Y - 14 - Math.sin(shotPhase * Math.PI) * 14;
              diezPose = 'jump';
              bx = shotPhase < 0.35 ? 255 + (shotPhase / 0.35) * 40 : 295 + ((shotPhase - 0.35) / 0.65) * 52;
              by = PITCH_MID_Y - 12 - Math.sin(shotPhase * Math.PI) * 14;
              break;
            }
            case 'free_kick': {
              diezX = 248;
              diezPose = 'kick';
              // 2-man English wall
              drawEnglandPlayer(ctx, 'guard', 274, PITCH_MID_Y - 14, 1);
              drawEnglandPlayer(ctx, 'guard', 274, PITCH_MID_Y - 2, 1);
              bx = 260 + shotPhase * 86;
              by = PITCH_MID_Y + 2 - Math.sin(shotPhase * Math.PI) * 28;
              break;
            }
            case 'absurd_bounce': {
              diezX = 278;
              diezPose = 'kick';
              bx = 290 + shotPhase * 56;
              by = PITCH_MID_Y - 4 - Math.abs(Math.sin(shotPhase * Math.PI * 3)) * 18;
              break;
            }
            case 'dribble_keeper': {
              diezX = 280 + shotPhase * 38;
              diezPose = 'dribble';
              bx = diezX + 13;
              by = PITCH_MID_Y + 4;
              break;
            }
            case 'own_goal': {
              diezX = 250;
              diezPose = 'celebrate_1';
              drawEnglandPlayer(ctx, 'run', 298, PITCH_MID_Y - 6, 1);
              bx = 308 + shotPhase * 38;
              by = PITCH_MID_Y + 2;
              break;
            }
            default: {
              // backheel / standard finish
              diezX = 292;
              diezPose = 'kick';
              bx = 302 + shotPhase * 44;
              by = PITCH_MID_Y + 2 - Math.sin(shotPhase * Math.PI) * 12;
            }
          }

          drawElDiez(ctx, diezPose, diezX, diezY, 1);
          drawBall(ctx, bx, by, ballFrame, 1);
        } else {
          // Ball resting in back of net
          drawBall(ctx, W - 14, PITCH_MID_Y + 4, 0, 1);

          // Celebration run / knee slide!
          const celT = celebElapsed - 0.85;
          if (celebrationStyleRef.current === 'knee_slide') {
            const slideX = Math.max(195, 290 - celT * 42);
            drawElDiez(ctx, 'knee_slide', slideX, PITCH_MID_Y + 2, 1, true);
            // Grass turf sparks behind knees
            if (celT < 1.8) {
              ctx.fillStyle = '#8BC34A';
              ctx.fillRect(Math.round(slideX + 15), PITCH_MID_Y + 15, 2, 2);
              ctx.fillRect(Math.round(slideX + 19), PITCH_MID_Y + 12, 2, 2);
            }
          } else {
            const celPose: DiezPose = Math.floor(t * 6) % 2 === 0 ? 'celebrate_1' : 'celebrate_2';
            const hop = Math.round(Math.abs(Math.sin(t * 8)) * 5);
            drawElDiez(ctx, celPose, 248, PITCH_MID_Y - 8 - hop, 1);
          }
        }
      } else if (phase === 'shortBreak' || phase === 'longBreak') {
        // BREAK SCENE: El Diez drinking mate at center circle!
        drawKeeper(ctx, 'stand', W - 36, PITCH_MID_Y - 12, 1);
        drawEnglandPlayer(ctx, 'guard', 240, PITCH_MID_Y - 16, 1, true);
        drawEnglandPlayer(ctx, 'guard', 256, PITCH_MID_Y + 10, 1, true);

        const diezX = W / 2 - 8;
        const diezY = PITCH_MID_Y - 12;
        drawElDiez(ctx, 'mate', diezX, diezY, 1);
        drawBall(ctx, diezX - 11, diezY + 13, 0, 1);

        // Gentle mate steam pixels rising
        if (animationIntensity !== 'none') {
          const steamY = Math.floor((t * 6) % 7);
          ctx.fillStyle = 'rgba(248, 245, 233, 0.75)';
          ctx.fillRect(diezX + 11, diezY + 3 - steamY, 1, 2);
          ctx.fillRect(diezX + 13, diezY + 5 - ((steamY + 3) % 7), 1, 2);
        }
      } else if (allTasksDoneToday && !isRunning && !hasStartedCurrentFocus) {
        // ALL TASKS COMPLETED TODAY -> LIFTING THE WORLD CUP!
        drawKeeper(ctx, 'stand', W - 36, PITCH_MID_Y - 12, 1);
        const hop = animationIntensity === 'none' ? 0 : Math.round(Math.abs(Math.sin(t * 5)) * 3);
        drawElDiez(ctx, 'trophy', W / 2 - 7, PITCH_MID_Y - 14 - hop, 1);
        drawBall(ctx, W / 2 + 12, PITCH_MID_Y + 2, 0, 1);
      } else {
        // ACTIVE FOCUS OR IDLE / PAUSED
        const clampedP = Math.max(0, Math.min(1, progress));

        // 4 English defenders (fall as El Diez dribbles past each threshold!)
        DEFENDERS.forEach((def) => {
          const beaten = hasStartedCurrentFocus && clampedP > def.threshold + 0.03;
          const dizzyPhase = Math.floor(t * 5) % 2;
          drawEnglandPlayer(ctx, beaten ? 'fallen' : 'guard', def.x, def.y, 1, true);
          if (beaten && animationIntensity !== 'none') {
            ctx.fillStyle = '#F4C542';
            ctx.fillRect(def.x + 4 + dizzyPhase * 3, def.y + 4, 2, 2);
            ctx.fillRect(def.x + 10 - dizzyPhase * 3, def.y + 5, 2, 2);
          }
        });

        // English keeper waiting on goal line
        const keeperBob = calm ? 0 : Math.round(Math.sin(t * 3) * 1);
        drawKeeper(ctx, 'stand', W - 36, PITCH_MID_Y - 11 + keeperBob, 1);

        // El Diez position linked directly to real Pomodoro/Flowtime progress (0 -> 1)
        const startX = 142;
        const endX = 300;
        const diezX = hasStartedCurrentFocus
          ? startX + clampedP * (endX - startX)
          : W / 2 - 22;

        // Gentle vertical weave around defenders
        const weaveY = hasStartedCurrentFocus
          ? Math.sin(clampedP * Math.PI * 4) * 14
          : 0;
        const diezY = PITCH_MID_Y - 10 + weaveY;

        let diezPose: DiezPose = 'idle';
        let ballX = diezX + 12;
        let ballY = diezY + 13;
        let ballShadowOffset = 0;

        if (isRunning) {
          // Near a defender threshold -> dribble animation!
          const nearDefender = DEFENDERS.some(
            (d) => Math.abs(clampedP - d.threshold) < 0.045
          );
          if (clampedP >= 0.96) {
            // Min 24-25: preparing to shoot!
            diezPose = 'dribble';
            ballX = diezX + 14;
            // Subtle golden shine on boot when about to score
            if (animationIntensity !== 'none' && Math.floor(t * 6) % 2 === 0) {
              ctx.fillStyle = '#F4C542';
              ctx.fillRect(Math.round(diezX + 12), Math.round(diezY + 16), 3, 3);
            }
          } else if (nearDefender) {
            diezPose = 'dribble';
            ballX = diezX + 13;
          } else {
            // Calm, steady run during focus so it's pleasant and non-distracting
            const strideSpeed = calm ? 2.2 : 4.2;
            diezPose = Math.floor(t * strideSpeed) % 2 === 0 ? 'run_1' : 'run_2';
            ballX = diezX + 12 + (diezPose === 'run_1' ? 2 : 0);
          }
        } else if (!hasStartedCurrentFocus) {
          // Idle before kickoff: juggling the ball!
          if (animationIntensity === 'none' || minimalFocusMode) {
            diezPose = 'idle';
          } else {
            const jugPhase = Math.floor(t * 3.4) % 2;
            diezPose = jugPhase === 0 ? 'juggle_1' : 'juggle_2';
            const bounceH = Math.round(Math.abs(Math.sin(t * 5.2)) * 9);
            ballX = jugPhase === 0 ? diezX + 10 : diezX + 2;
            ballY = diezY + 9 - bounceH;
            ballShadowOffset = bounceH;
          }
        } else {
          // Paused mid-match
          diezPose = 'idle';
          ballX = diezX + 12;
          ballY = diezY + 13;
        }

        drawElDiez(ctx, diezPose, diezX, diezY, 1);
        drawBall(ctx, ballX, ballY, isRunning ? ballFrame : 0, 1, ballShadowOffset);

        // Subtle pixel jersey tag above El Diez
        ctx.fillStyle = 'rgba(16, 24, 32, 0.72)';
        ctx.fillRect(Math.round(diezX + 1), Math.round(diezY - 8), 13, 7);
        ctx.fillStyle = '#F4C542';
        ctx.font = 'bold 5px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(playerJersey), Math.round(diezX + 7.5), Math.round(diezY - 4));
      }

      // 9. FALLING CONFETTI (PAPELITOS CELESTES Y BLANCOS)
      if (confettiRef.current.length > 0 && animationIntensity !== 'none') {
        for (const p of confettiRef.current) {
          p.x += p.vx + Math.sin(t * 4 + p.y * 0.05) * 0.35;
          p.y += p.vy;
          if (p.y > H) {
            p.y = -4;
            p.x = Math.random() * W;
          }
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
      }

      if (animationIntensity !== 'none') {
        rafId = requestAnimationFrame(drawScene);
      }
    };

    rafId = requestAnimationFrame(drawScene);
    return () => cancelAnimationFrame(rafId);
  }, [
    phase,
    isRunning,
    progress,
    hasStartedCurrentFocus,
    celebration,
    allTasksDoneToday,
    theme,
    animationIntensity,
    minimalFocusMode,
    playerJersey,
  ]);

  // Play milestone label under pitch during focus
  const playStageLabel = (() => {
    if (celebration) return celebration.goalName;
    if (phase === 'shortBreak' || phase === 'longBreak') return 'ENTRETIEMPO • MATE Y TERMO';
    if (!hasStartedCurrentFocus) return 'EN MITAD DE CANCHA • ESPERANDO EL PITAZO';
    if (progress < 0.2) return 'RECIBE EN MITAD DE CANCHA (0/4 INGLESES)';
    if (progress < 0.4) return 'GAMBETEÓ AL 1° INGLÉS (1/4)';
    if (progress < 0.6) return 'DEJÓ EN EL CAMINO AL 2° INGLÉS (2/4)';
    if (progress < 0.8) return 'DESPARRAMÓ AL 3° INGLÉS (3/4)';
    if (progress < 0.96) return 'MANO A MANO CON EL ARQUERO (4/4)';
    return 'SE PERFILA PARA DEFINIR... ¡SE VIENE EL GOL!';
  })();

  return (
    <div className="relative overflow-hidden border-3 border-[#102A43] bg-[#101820] dark:border-[#060B10]">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="pixelated block aspect-[360/208] w-full"
      />

      {/* Play Progression Strip */}
      <div className="flex items-center justify-between gap-2 border-t-2 border-[#101820] bg-[#102A43] px-3 py-1.5 text-[10px] text-[#F8F5E9]">
        <span className="font-pixel-sub truncate uppercase tracking-wider text-[#F4C542]">
          {playStageLabel}
        </span>
        {phase === 'focus' && hasStartedCurrentFocus && !celebration && (
          <div className="flex shrink-0 items-center gap-1" title="Ingleses gambeteados">
            {DEFENDERS.map((d, idx) => (
              <span
                key={idx}
                className={`h-2.5 w-2.5 border border-[#101820] transition-colors ${
                  progress > d.threshold + 0.03 ? 'bg-[#74ACDF]' : 'bg-[#243B55]'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* GOAL / CONCEDED OVERLAY */}
      {celebration && (
        <div
          onClick={onDismissCelebration}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
              onDismissCelebration();
            }
          }}
          className="absolute inset-0 z-20 flex cursor-pointer flex-col items-center justify-center bg-[#101820]/65 p-4 text-center"
        >
          <div
            className={`animate-goal-flash border-4 border-[#101820] px-5 py-3 shadow-[6px_6px_0px_#101820] ${
              celebration.isAgainstArgentina
                ? 'bg-[#D63031] text-[#F8F5E9]'
                : celebration.isHatTrick
                ? 'bg-[#F4C542] text-[#101820]'
                : 'bg-[#74ACDF] text-[#101820]'
            }`}
          >
            <p className="font-pixel text-lg leading-tight sm:text-2xl">
              {celebration.isAgainstArgentina
                ? 'GOL INGLÉS'
                : celebration.isHatTrick
                ? '¡HAT-TRICK!'
                : '¡GOOOOOOL!'}
            </p>
            <p className="font-pixel-sub mt-1.5 text-xs font-bold uppercase">
              {celebration.goalName}
            </p>
          </div>

          <p className="mt-3 max-w-sm border-2 border-[#101820] bg-[#F8F5E9] px-3 py-1.5 text-xs font-semibold text-[#102A43] shadow-[3px_3px_0px_#101820]">
            {celebration.commentary}
          </p>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDismissCelebration();
            }}
            className="arcade-btn font-pixel-sub mt-3 bg-[#102A43] px-3 py-1 text-[10px] font-bold uppercase text-[#F8F5E9]"
          >
            Omitir festejo
          </button>
        </div>
      )}
    </div>
  );
};
