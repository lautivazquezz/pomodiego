import { CareerStats } from './stats';
import { MetaStats } from './storage';

export type BadgeIconId =
  | 'boot'
  | 'ball'
  | 'hattrick'
  | 'clean_ball'
  | 'mate'
  | 'flame'
  | 'skull_flag'
  | 'book_trophy'
  | 'star_30'
  | 'world_cup'
  | 'phoenix'
  | 'three_stars';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: BadgeIconId;
  tier: 'bronze' | 'silver' | 'gold' | 'legend';
  evaluate: (stats: CareerStats, meta: MetaStats) => {
    unlocked: boolean;
    current: number;
    target: number;
    unit: string;
  };
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'debut',
    title: 'Debut profesional',
    description: 'Completá tu primer Pomodoro oficial.',
    icon: 'boot',
    tier: 'bronze',
    evaluate: (s) => ({
      unlocked: s.totalGoals >= 1,
      current: Math.min(1, s.totalGoals),
      target: 1,
      unit: 'sesión',
    }),
  },
  {
    id: 'primer_grito',
    title: 'Primer grito sagrado',
    description: 'Convertí tu primer gol contra Inglaterra.',
    icon: 'ball',
    tier: 'bronze',
    evaluate: (s) => ({
      unlocked: s.totalGoals >= 1,
      current: Math.min(1, s.totalGoals),
      target: 1,
      unit: 'gol',
    }),
  },
  {
    id: 'hat_trick',
    title: 'Hat-Trick',
    description: 'Completá tres sesiones consecutivas sin abandonar.',
    icon: 'hattrick',
    tier: 'silver',
    evaluate: (s) => ({
      unlocked: s.hatTricks >= 1,
      current: Math.min(1, s.hatTricks),
      target: 1,
      unit: 'triplete',
    }),
  },
  {
    id: 'la_pelota_no_se_mancha',
    title: 'La pelota no se mancha',
    description: 'Completá todas las tareas del día.',
    icon: 'clean_ball',
    tier: 'silver',
    evaluate: (_s, meta) => ({
      unlocked: meta.allTasksCompletedDays.length >= 1,
      current: Math.min(1, meta.allTasksCompletedDays.length),
      target: 1,
      unit: 'jornada',
    }),
  },
  {
    id: 'ultimo_romantico',
    title: 'El último romántico',
    description: 'Estudiá o trabajá un domingo.',
    icon: 'mate',
    tier: 'silver',
    evaluate: (s) => ({
      unlocked: s.studiedOnSunday,
      current: s.studiedOnSunday ? 1 : 0,
      target: 1,
      unit: 'domingo',
    }),
  },
  {
    id: 'pecho_caliente',
    title: 'Pecho caliente',
    description: 'Meté 8 sesiones de concentración en un mismo día.',
    icon: 'flame',
    tier: 'gold',
    evaluate: (s) => ({
      unlocked: s.maxGoalsInOneDay >= 8,
      current: Math.min(8, s.maxGoalsInOneDay),
      target: 8,
      unit: 'goles/día',
    }),
  },
  {
    id: 'terror_inglaterra',
    title: 'El terror de Inglaterra',
    description: 'Acumulá 100 goles en tu carrera.',
    icon: 'skull_flag',
    tier: 'gold',
    evaluate: (s) => ({
      unlocked: s.totalGoals >= 100,
      current: Math.min(100, s.totalGoals),
      target: 100,
      unit: 'goles',
    }),
  },
  {
    id: 'estudiante_anio',
    title: 'Estudiante del año',
    description: 'Acumulá 100 horas de concentración real.',
    icon: 'book_trophy',
    tier: 'gold',
    evaluate: (s) => ({
      unlocked: s.totalHours >= 100,
      current: Math.min(100, Math.floor(s.totalHours)),
      target: 100,
      unit: 'horas',
    }),
  },
  {
    id: 'el_elegido',
    title: 'El elegido',
    description: 'Mantené una racha invicta de 30 días consecutivos.',
    icon: 'star_30',
    tier: 'legend',
    evaluate: (s) => ({
      unlocked: s.bestStreak >= 30,
      current: Math.min(30, s.bestStreak),
      target: 30,
      unit: 'días',
    }),
  },
  {
    id: 'campeon_mundo',
    title: 'Campeón del Mundo',
    description: 'Alcanzá la leyenda de 1.000 goles acumulados.',
    icon: 'world_cup',
    tier: 'legend',
    evaluate: (s) => ({
      unlocked: s.totalGoals >= 1000,
      current: Math.min(1000, s.totalGoals),
      target: 1000,
      unit: 'goles',
    }),
  },
  {
    id: 'recuperacion_milagrosa',
    title: 'Recuperación milagrosa',
    description: 'Volvé a jugar después de 7 días sin actividad.',
    icon: 'phoenix',
    tier: 'silver',
    evaluate: (s) => ({
      unlocked: s.recoveredAfterSevenDays,
      current: s.recoveredAfterSevenDays ? 1 : 0,
      target: 1,
      unit: 'regreso',
    }),
  },
  {
    id: 'muchachos',
    title: 'Muchachos',
    description: 'Conseguí tres títulos diarios consecutivos.',
    icon: 'three_stars',
    tier: 'gold',
    evaluate: (s) => ({
      unlocked: s.maxConsecutiveTitles >= 3,
      current: Math.min(3, s.maxConsecutiveTitles),
      target: 3,
      unit: 'títulos',
    }),
  },
];
