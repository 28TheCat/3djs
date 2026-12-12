export const standLabels = {
  none: '无底座',
  shadow: '纯投影',
  glow: '悬浮光晕',
  rings: '双层光环',
  orbit: '星轨',
  crest: '几何纹章',
  solid: '立体底座',
} as const;

export type StandStyle = keyof typeof standLabels;
