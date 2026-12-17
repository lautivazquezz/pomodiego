import { GoalTypeId } from '../types';

export type CommentaryCategory =
  | 'idle'
  | 'start'
  | 'focus'
  | 'pause'
  | 'abandon'
  | 'goal'
  | 'goleada'
  | 'hatTrick'
  | 'break'
  | 'allTasksDone';

const MESSAGES: Record<CommentaryCategory, string[]> = {
  idle: [
    'La productividad es lo más lindo que hay. ¡Tocá Iniciar y salimos a la cancha!',
    'Un Pomodoro más y los liquidamos.',
    'El estudio no se mancha. Acomodate los apuntes que pita el árbitro.',
    '25 minutos para hacer historia.',
    'Nacido para estudiar, obligado a rendir.',
    'Estadio Azteca repleto. Inglaterra ya transpira.',
  ],
  start: [
    'Hoy se juega, muchachos.',
    'Ponete los cortos que arrancamos.',
    'Dale, campeón, que el parcial no se aprueba solo.',
    'Hay clima de final en el departamento.',
    'Todo listo para una nueva exhibición académica.',
    'Movió Argentina. A dejar la vida en cada apunte.',
    '¡Pita el juez! Se terminó el chamuyo, empieza el partido.',
  ],
  focus: [
    'Arranca por la derecha el genio del repaso.',
    'Lo dejaron estudiar y ahora se arrepienten.',
    'Inglaterra no encuentra la forma de marcarlo.',
    'Está haciendo estragos con la bibliografía.',
    'La biblioteca es una caldera.',
    'Siempre con la cabeza levantada, leyendo todo.',
    'Pisa la pelota, limpia el escritorio, ¡qué calidad!',
    'Los ingleses piden cambio de cátedra.',
    'Toque, devolución y subrayado quirúrgico.',
    'No le sacan la concentración ni con doble marca.',
  ],
  pause: [
    '¿Qué pasó, maestro? ¿Te tiró el aductor?',
    'Entran los médicos con el spray mágico.',
    'Se encuentra demorado el encuentro.',
    'El jugador pidió asistencia psicológica y un sanguchito.',
    'Minuto de hidratación. No te cuelgues con el celu.',
    'El árbitro detiene las acciones. Volvé cuando estés listo.',
  ],
  abandon: [
    'Nos vacunaron de contra.',
    'Increíble lo que acaba de pasar.',
    'Se durmió la defensa y facturó Inglaterra.',
    'Hay caras largas en el cuerpo técnico.',
    'Regalamos la mitad de la cancha. ¡A despertarse!',
    'Gol inglés por distracción. Esto se da vuelta estudiando.',
  ],
  goal: [
    '¡GOOOOOOL ARGENTINO! ¡Qué manera de estudiar, por favor!',
    'El profesor pide explicaciones.',
    'Inglaterra solicita la suspensión del encuentro.',
    'La facultad está de rodillas.',
    'El conocimiento vuelve a ser argentino.',
    '¡Barrilete académico! ¿De qué cátedra viniste?',
    'Clavada al ángulo del apunte. Inatajable.',
    '¡Emoción en las tribunas! Otro ladrillo en la pared del 10.',
  ],
  goleada: [
    'Hay pedido de control antidoping.',
    'La FIFA investiga sus métodos de estudio.',
    'El rector acaba de presentar la renuncia.',
    'Los ingleses se quieren ir antes del entretiempo.',
    'Está completamente intratable.',
    'Interviene el Ministerio de Educación.',
    'Esto ya es abuso de autoridad futbolística.',
  ],
  hatTrick: [
    '¡HAT-TRICK HISTÓRICO! Se lleva la pelota y el parcial a casa.',
    '¡TRES AL HILO! Que le entreguen el título hoy mismo.',
    'Triplete celeste y blanco. El arquero inglés pidió licencia.',
  ],
  break: [
    'A hidratarse, figura.',
    'Sale un amargo.',
    'El cuerpo técnico recomienda unos mates.',
    'Cinco minutos y volvemos a hacer historia.',
    'Se lo vio al Diez comiendo una criollita.',
    'Estirá las piernas, que el segundo tiempo es nuestro.',
    'Charla técnica con termo bajo el brazo.',
  ],
  allTasksDone: [
    '¡CAMPEÓN DE LA JORNADA! Liquidaste toda la planilla.',
    '¡La pelota no se mancha! Todas las tareas completas.',
    'Vuelta olímpica en el living. ¡Traigan la Copa!',
  ],
};

export interface GoalTypeMeta {
  id: GoalTypeId;
  name: string;
  description: string;
  isOwnGoalByEngland?: boolean;
}

export const GOAL_TYPES: GoalTypeMeta[] = [
  {
    id: 'free_kick',
    name: 'GOL DE TIRO LIBRE',
    description: 'La colgó del ángulo por arriba de la barrera inglesa.',
  },
  {
    id: 'bicycle',
    name: 'GOL DE CHILENA',
    description: 'Piruetón en el área chica. Aplauden hasta los rivales.',
  },
  {
    id: 'header',
    name: 'GOL DE CABEZA',
    description: 'Saltó más alto que el promedio de la cátedra y la mandó a guardar.',
  },
  {
    id: 'backheel',
    name: 'GOL DE TAQUITO',
    description: 'Lujo total de espaldas al arco. Falta de respeto deportiva.',
  },
  {
    id: 'midfield',
    name: 'GOL DESDE MITAD DE CANCHA',
    description: 'Lo vio adelantado al arquero inglés y le tiró un misil teledirigido.',
  },
  {
    id: 'absurd_bounce',
    name: 'GOL DE REBOTE ABSURDO',
    description: 'Pegó en el palo, en la espalda del arquero, en una paloma y entró.',
  },
  {
    id: 'dribble_keeper',
    name: 'GAMBETA AL ARQUERO',
    description: 'Lo dejó desparramado mirando la tribuna y entró caminando con la pelota.',
  },
  {
    id: 'own_goal',
    name: 'GOL EN CONTRA INGLÉS',
    description: 'El defensor inglés se puso nervioso ante tanta lectura y la metió en su propio arco.',
    isOwnGoalByEngland: true,
  },
];

// Non-repeating random picker per category
const lastPickedByKey = new Map<string, number[]>();

export function pickCommentary(category: CommentaryCategory): string {
  const pool = MESSAGES[category];
  if (!pool || pool.length === 0) return '';
  if (pool.length === 1) return pool[0];

  const history = lastPickedByKey.get(category) || [];
  const maxHistory = Math.min(pool.length - 1, Math.ceil(pool.length / 2));

  const candidates = pool
    .map((_, idx) => idx)
    .filter((idx) => !history.includes(idx));

  const chosenIdx =
    candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : Math.floor(Math.random() * pool.length);

  lastPickedByKey.set(category, [...history, chosenIdx].slice(-maxHistory));
  return pool[chosenIdx];
}

export function pickRandomGoalType(): GoalTypeMeta {
  const key = '__goal_types__';
  const history = lastPickedByKey.get(key) || [];
  const candidates = GOAL_TYPES.map((_, i) => i).filter((i) => !history.includes(i));
  const idx =
    candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : Math.floor(Math.random() * GOAL_TYPES.length);

  lastPickedByKey.set(key, [...history, idx].slice(-4));
  return GOAL_TYPES[idx];
}

export const PITCH_SPONSORS = [
  { text: 'YERBA LA REGULARIDAD', bg: '#2C6E31', fg: '#F8F5E9' },
  { text: 'FOTOCOPIAS EL APUNTE', bg: '#F4C542', fg: '#101820' },
  { text: 'ALFAJORES EL RECUPERATORIO', bg: '#102A43', fg: '#F4C542' },
  { text: 'SEGUROS LA CORRELATIVA', bg: '#74ACDF', fg: '#101820' },
  { text: 'FERRETERIA LOS SUPLENTES', bg: '#D63031', fg: '#F8F5E9' },
  { text: 'CAFE ULTIMA MESA', bg: '#3E2723', fg: '#F8F5E9' },
];
