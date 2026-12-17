// Handcrafted 16-bit Pixel Art Sprite System for PomoDiego
// Zero emojis — authentic pixel grids rendered crisply to Canvas2D

export type Palette = Record<string, string>;

export type DiezPose =
  | 'idle'
  | 'juggle_1'
  | 'juggle_2'
  | 'run_1'
  | 'run_2'
  | 'dribble'
  | 'jump'
  | 'kick'
  | 'celebrate_1'
  | 'celebrate_2'
  | 'knee_slide'
  | 'mate'
  | 'trophy';

export type OpponentPose = 'guard' | 'run' | 'fallen';
export type KeeperPose = 'stand' | 'dive';
export type RefPose = 'stand' | 'signal';

export const DIEZ_PALETTE: Palette = {
  H: '#1A1412', // dark curly hair
  h: '#382B24', // hair highlight
  S: '#E8B288', // skin
  s: '#C98E63', // skin shadow
  E: '#101820', // eyes / outline
  C: '#74ACDF', // Argentina celeste
  c: '#508CC4', // celeste shade
  W: '#F8F5E9', // warm white
  K: '#141B24', // black shorts / boots
  k: '#2B3748', // shorts highlight
  G: '#F4C542', // trophy gold / badge
  g: '#C9961A', // gold shade
  M: '#2D6A35', // mate gourd green
  m: '#6A4128', // wooden mate / leather
  T: '#B8C4CE', // thermos silver / bombilla
  R: '#D63031', // red thermos cap / detail
};

export const ENGLAND_PALETTE: Palette = {
  H: '#D4A14A', // blond/sandy hair
  h: '#A87628', // hair shade
  S: '#F2C6A0', // skin
  s: '#D49E78', // skin shade
  E: '#101820', // eyes
  W: '#F8F5E9', // white shirt / socks
  w: '#D5D9DF', // white shade
  N: '#163152', // navy shorts
  n: '#0D1F36', // navy shade
  R: '#D63031', // England red trim
  K: '#141B24', // boots
  G: '#F4C542', // dizzy stars
};

export const KEEPER_PALETTE: Palette = {
  H: '#5C3B1E', // brown hair
  S: '#F0C09B', // skin
  E: '#101820', // eyes
  J: '#34A853', // 80s retro green keeper jersey
  j: '#1E7336', // jersey shade
  Y: '#F4C542', // collar / stripes
  W: '#FFFFFF', // goalkeeper gloves & socks
  K: '#141B24', // shorts & boots
};

export const REF_PALETTE: Palette = {
  H: '#4A4F57', // greying ref hair
  S: '#E8B794', // skin
  E: '#101820', // eyes
  K: '#18202A', // black kit
  k: '#2F3C4C', // kit highlight
  W: '#F8F5E9', // collar / cuffs
  Y: '#F4C542', // yellow card / whistle
};

export const BALL_PALETTE: Palette = {
  W: '#F8F5E9',
  K: '#101820',
  G: '#BFC9D4',
};

// 14x20 pixel grids for "El Diez" (stocky build, iconic big dark curly hair, striped #10 kit)
const DIEZ_SPRITES: Record<DiezPose, string[]> = {
  idle: [
    '....HHHHHH....',
    '...HHhHHhHH...',
    '..HHhHHHHhHH..',
    '..HHSSSSSSHH..',
    '..HHSEssESHH..',
    '...HSSSSSSH...',
    '....SSssSS....',
    '...CWWCCWWC...',
    '..SCWWCCWWCS..',
    '..SCWCGCCWCS..',
    '..sCWWCCWWCs..',
    '...CWWCCWWC...',
    '...KKKKKKKK...',
    '...KKk..kKK...',
    '...KK....KK...',
    '...SS....SS...',
    '...WW....WW...',
    '...WW....WW...',
    '..KKK....KKK..',
    '..............',
  ],
  juggle_1: [
    '....HHHHHH....',
    '...HHhHHhHH...',
    '..HHhHHHHhHH..',
    '..HHSSSSSSHH..',
    '..HHSEssESHH..',
    '...HSSSSSSH...',
    '....SSssSS....',
    '..SCWWCCWWCS..',
    '.S.CWWCCWWC.S.',
    '...CWCGCCWC...',
    '...CWWCCWWC...',
    '...KKKKKKKK...',
    '...KKk..kKK...',
    '...KK....KKK..',
    '...SS.....SS..',
    '...WW....WW...',
    '...WW...KKK...',
    '..KKK.........',
    '..............',
    '..............',
  ],
  juggle_2: [
    '....HHHHHH....',
    '...HHhHHhHH...',
    '..HHhHHHHhHH..',
    '..HHSSSSSSHH..',
    '..HHSEssESHH..',
    '...HSSSSSSH...',
    '....SSssSS....',
    '..SCWWCCWWCS..',
    '.S.CWWCCWWC.S.',
    '...CWCGCCWC...',
    '...CWWCCWWC...',
    '...KKKKKKKK...',
    '..KKk...kKK...',
    '.KKK.....KK...',
    '..SS.....SS...',
    '...WW....WW...',
    '...KKK...WW...',
    '........KKK...',
    '..............',
    '..............',
  ],
  run_1: [
    '.....HHHHHH...',
    '....HHhHHhHH..',
    '...HHhHHHHhHH.',
    '...HHSSSSSSHH.',
    '...HHSSESsEHH.',
    '....HSSSSSSH..',
    '.....SSssSS...',
    '...SCWWCCWWC..',
    '..S.CWWCCWWCS.',
    '....CWCGCCWCS.',
    '....CWWCCWWC..',
    '....KKKKKKKK..',
    '...KKk...kKK..',
    '..KKK.....KKK.',
    '..SS.......SS.',
    '.WW.........WW',
    'KKK........KKK',
    '..............',
    '..............',
    '..............',
  ],
  run_2: [
    '..............',
    '.....HHHHHH...',
    '....HHhHHhHH..',
    '...HHhHHHHhHH.',
    '...HHSSSSSSHH.',
    '...HHSSESsEHH.',
    '....HSSSSSSH..',
    '.....SSssSS...',
    '....CWWCCWWCS.',
    '...SCWWCCWWC..',
    '...SCWCGCCWC..',
    '....CWWCCWWC..',
    '....KKKKKKKK..',
    '....KKk.kKK...',
    '.....KK.KK....',
    '....SS...SS...',
    '....WW...WW...',
    '...KKK...KKK..',
    '..............',
    '..............',
  ],
  dribble: [
    '......HHHHHH..',
    '.....HHhHHhHH.',
    '....HHhHHHHhHH',
    '....HHSSSSSSHH',
    '....HHSSESsEHH',
    '.....HSSSSSSH.',
    '....SCWWCCWWC.',
    '...S.CWWCCWWCS',
    '.....CWCGCCWC.',
    '....CWWCCWWC..',
    '....KKKKKKKK..',
    '...KKk...kKK..',
    '..KK......KK..',
    '..SS.....SS...',
    '.WW......WW...',
    '.KKK....KKK...',
    '..............',
    '..............',
    '..............',
    '..............',
  ],
  jump: [
    '....HHHHHH....',
    '...HHhHHhHH...',
    '..HHhHHHHhHH..',
    '..HHSSSSSSHH..',
    '..HHSSESsEHH..',
    '...HSSSSSSH...',
    '.S..CWWCCWWC.S',
    '..S.CWWCCWWCS.',
    '....CWCGCCWC..',
    '....CWWCCWWC..',
    '....KKKKKKKK..',
    '...KKk...kKK..',
    '..KK......KK..',
    '..SS.....SS...',
    '..WW....WW....',
    '..KKK..KKK....',
    '..............',
    '..............',
    '..............',
    '..............',
  ],
  kick: [
    '....HHHHHH....',
    '...HHhHHhHH...',
    '..HHhHHHHhHH..',
    '..HHSSSSSSHH..',
    '..HHSSESsEHH..',
    '...HSSSSSSH...',
    '..S.CWWCCWWC..',
    '.S..CWWCCWWCS.',
    '....CWCGCCWCS.',
    '....CWWCCWWC..',
    '....KKKKKKKK..',
    '...KKk...KKK..',
    '...KK.....KKK.',
    '...SS......SSW',
    '...WW.......KK',
    '...WW.........',
    '..KKK.........',
    '..............',
    '..............',
    '..............',
  ],
  celebrate_1: [
    '.S..HHHHHH..S.',
    '..SHHhHHhHHS..',
    '..HHhHHHHhHH..',
    '..HHSSSSSSHH..',
    '..HHSEssESHH..',
    '...HSSWWSSH...',
    '....CWWCCWWC..',
    '....CWWCCWWC..',
    '....CWCGCCWC..',
    '....CWWCCWWC..',
    '....KKKKKKKK..',
    '...KKk...kKK..',
    '...KK.....KK..',
    '...SS.....SS..',
    '...WW.....WW..',
    '..KKK.....KKK.',
    '..............',
    '..............',
    '..............',
    '..............',
  ],
  celebrate_2: [
    '....HHHHHH...S',
    '...HHhHHhHH.S.',
    '..HHhHHHHhHHS.',
    '..HHSSSSSSHH..',
    '..HHSEssESHH..',
    '...HSSWWSSH...',
    '..S.CWWCCWWC..',
    '.S..CWWCCWWC..',
    '....CWCGCCWC..',
    '....CWWCCWWC..',
    '....KKKKKKKK..',
    '..KKk....kKK..',
    '..KK......KK..',
    '..SS.....SS...',
    '.WW......WW...',
    '.KKK....KKK...',
    '..............',
    '..............',
    '..............',
    '..............',
  ],
  knee_slide: [
    '..............',
    '..............',
    '..............',
    '.S...HHHHHH.S.',
    '..S.HHhHHhHHS.',
    '...HHhHHHHhHH.',
    '...HHSSSSSSHH.',
    '...HHSEssESHH.',
    '....HSSWWSSH..',
    '....CWWCCWWC..',
    '....CWCGCCWC..',
    '....CWWCCWWC..',
    '...KKKKKKKK...',
    '..KKKKK..KKK..',
    '.WWKKK...SS...',
    'KKK......WW...',
    '........KKK...',
    '..............',
    '..............',
    '..............',
  ],
  mate: [
    '....HHHHHH....',
    '...HHhHHhHH...',
    '..HHhHHHHhHH..',
    '..HHSSSSSSHH..',
    '..HHSEssESHH..',
    '...HSSSSSSH...',
    '....SSssSST...',
    '...CWWCCWWT...',
    '..SCWWCCWWSm..',
    '..RCWCGCCWSM..',
    '..TCWWCCWWSM..',
    '..TCKKKKKKKK..',
    '..TTKKk..kKK..',
    '...KK.....KK..',
    '...SS.....SS..',
    '...WW.....WW..',
    '...WW.....WW..',
    '..KKK....KKK..',
    '..............',
    '..............',
  ],
  trophy: [
    '....GGGGGG....',
    '...GGgGGgGG...',
    '....GGGGGG....',
    '.....GGGG.....',
    '.S...GGGG...S.',
    '..S.HHHHHH.S..',
    '..SHHhHHhHHS..',
    '..HHhHHHHhHH..',
    '..HHSSSSSSHH..',
    '..HHSEssESHH..',
    '...HSSWWSSH...',
    '...CWWCCWWC...',
    '...CWCGCCWC...',
    '...CWWCCWWC...',
    '...KKKKKKKK...',
    '...KKk..kKK...',
    '...SS....SS...',
    '...WW....WW...',
    '..KKK....KKK..',
    '..............',
  ],
};

const ENGLAND_SPRITES: Record<OpponentPose, string[]> = {
  guard: [
    '....HHHHHH....',
    '...HHhHHhHH...',
    '...HHSSSSHH...',
    '...HESSssEH...',
    '....SSSSSS....',
    '...WWWWWWWW...',
    '..SWWWWRWWWS..',
    '..SWWWWWWWWS..',
    '..sWWWWWWWWs..',
    '...WWWWWWWW...',
    '...NNNNNNNN...',
    '...NNn..nNN...',
    '...NN....NN...',
    '...SS....SS...',
    '...WW....WW...',
    '...WW....WW...',
    '..KKK....KKK..',
    '..............',
  ],
  run: [
    '....HHHHHH....',
    '...HHhHHhHH...',
    '...HHSSSSHH...',
    '...HESSssEH...',
    '....SSSSSS....',
    '..SWWWWWWWW...',
    '.S.WWWWRWWWS..',
    '...WWWWWWWWS..',
    '...WWWWWWWW...',
    '...NNNNNNNN...',
    '..NNn...nNN...',
    '.NNN.....NNN..',
    '.SS.......SS..',
    'WW.........WW.',
    'KK.........KK.',
    '..............',
    '..............',
    '..............',
  ],
  fallen: [
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '....G....G....',
    '..............',
    '..........HHH.',
    '.........HHSSH',
    '..KKWWSSNNWWSH',
    '.KKWWWWNNNWWWH',
    '..KKWWSSNNWWw.',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
  ],
};

const KEEPER_SPRITES: Record<KeeperPose, string[]> = {
  stand: [
    '....HHHHHH....',
    '...HHSSSSHH...',
    '...HESSssEH...',
    '....SSSSSS....',
    '..W.JJYYJJ.W..',
    '..WJJJJJJJJW..',
    '...JJjJJjJJ...',
    '...JJJJJJJJ...',
    '...KKKKKKKK...',
    '...KK....KK...',
    '...SS....SS...',
    '...WW....WW...',
    '...WW....WW...',
    '..KKK....KKK..',
    '..............',
    '..............',
  ],
  dive: [
    '..............',
    '..............',
    '..............',
    '..............',
    'WW............',
    'WWJJJJ..HHHH..',
    '.JJYYJJHHSSH..',
    '..JJJJJJHSSH..',
    '....KKKKKK....',
    '.....KK..KK...',
    '......SS..SS..',
    '.......WW..WW.',
    '........KK..KK',
    '..............',
    '..............',
    '..............',
  ],
};

const REF_SPRITES: Record<RefPose, string[]> = {
  stand: [
    '....HHHHHH....',
    '...HHSSSSHH...',
    '...HESSssEH...',
    '....SSSSSS....',
    '...KKWWWWKK...',
    '..SKKKKKKKKS..',
    '..SKKkKKkKKS..',
    '...KKKKKKKK...',
    '...KKKKKKKK...',
    '...KK....KK...',
    '...SS....SS...',
    '...KK....KK...',
    '..KKK....KKK..',
    '..............',
  ],
  signal: [
    '....HHHHHH..Y.',
    '...HHSSSSHH.S.',
    '...HESSssEH.K.',
    '....SSSSSS.K..',
    '...KKWWWWKK...',
    '..SKKKKKKK....',
    '..SKKkKKkK....',
    '...KKKKKKKK...',
    '...KKKKKKKK...',
    '...KK....KK...',
    '...SS....SS...',
    '...KK....KK...',
    '..KKK....KKK..',
    '..............',
  ],
};

const BALL_FRAMES: string[][] = [
  [
    '..KKK..',
    '.KWWWK.',
    'KWKWKWK',
    'KWWKWWK',
    'KWKGKWK',
    '.KGGGK.',
    '..KKK..',
  ],
  [
    '..KKK..',
    '.KWKWK.',
    'KWWWWWK',
    'KKWWKKK',
    'KWGWGWK',
    '.KGGGK.',
    '..KKK..',
  ],
];

export function drawPixelGrid(
  ctx: CanvasRenderingContext2D,
  grid: string[],
  palette: Palette,
  x: number,
  y: number,
  scale = 1,
  flipX = false
): void {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const rx = Math.round(x);
  const ry = Math.round(y);

  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawCol = flipX ? cols - 1 - c : c;
      ctx.fillRect(rx + drawCol * scale, ry + r * scale, scale, scale);
    }
  }
}

export function drawElDiez(
  ctx: CanvasRenderingContext2D,
  pose: DiezPose,
  x: number,
  y: number,
  scale = 1,
  flipX = false
): void {
  // Ground shadow
  ctx.fillStyle = 'rgba(16, 24, 32, 0.34)';
  const shadowW = pose === 'knee_slide' ? 14 * scale : 10 * scale;
  const shadowY = y + (pose === 'jump' ? 20 * scale : 18 * scale);
  ctx.fillRect(Math.round(x + 2 * scale), Math.round(shadowY), shadowW, 2 * scale);

  drawPixelGrid(ctx, DIEZ_SPRITES[pose], DIEZ_PALETTE, x, y, scale, flipX);
}

export function drawEnglandPlayer(
  ctx: CanvasRenderingContext2D,
  pose: OpponentPose,
  x: number,
  y: number,
  scale = 1,
  flipX = false
): void {
  ctx.fillStyle = 'rgba(16, 24, 32, 0.32)';
  const shadowY = pose === 'fallen' ? y + 13 * scale : y + 16 * scale;
  const shadowW = pose === 'fallen' ? 13 * scale : 10 * scale;
  ctx.fillRect(Math.round(x + 2 * scale), Math.round(shadowY), shadowW, 2 * scale);

  drawPixelGrid(ctx, ENGLAND_SPRITES[pose], ENGLAND_PALETTE, x, y, scale, flipX);
}

export function drawKeeper(
  ctx: CanvasRenderingContext2D,
  pose: KeeperPose,
  x: number,
  y: number,
  scale = 1,
  flipX = false
): void {
  ctx.fillStyle = 'rgba(16, 24, 32, 0.3)';
  ctx.fillRect(Math.round(x + 2 * scale), Math.round(y + 13 * scale), 10 * scale, 2 * scale);
  drawPixelGrid(ctx, KEEPER_SPRITES[pose], KEEPER_PALETTE, x, y, scale, flipX);
}

export function drawReferee(
  ctx: CanvasRenderingContext2D,
  pose: RefPose,
  x: number,
  y: number,
  scale = 1,
  flipX = false
): void {
  ctx.fillStyle = 'rgba(16, 24, 32, 0.25)';
  ctx.fillRect(Math.round(x + 2 * scale), Math.round(y + 12 * scale), 9 * scale, 2 * scale);
  drawPixelGrid(ctx, REF_SPRITES[pose], REF_PALETTE, x, y, scale, flipX);
}

export function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  frame = 0,
  scale = 1,
  shadowOffsetY = 0
): void {
  // Ball shadow
  ctx.fillStyle = 'rgba(16, 24, 32, 0.35)';
  ctx.fillRect(
    Math.round(x + 1 * scale),
    Math.round(y + 6 * scale + shadowOffsetY),
    5 * scale,
    1.5 * scale
  );
  drawPixelGrid(ctx, BALL_FRAMES[frame % BALL_FRAMES.length], BALL_PALETTE, x, y, scale, false);
}

// Standalone portrait helper for Figurita Coleccionable & Newspaper PNG
export function drawDiezPortraitToCanvas(
  ctx: CanvasRenderingContext2D,
  pose: DiezPose,
  x: number,
  y: number,
  scale: number
): void {
  drawPixelGrid(ctx, DIEZ_SPRITES[pose], DIEZ_PALETTE, x, y, scale, false);
}
