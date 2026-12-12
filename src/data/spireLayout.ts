// 插画以左上角定位，文字以中心定位。坐标和宽高均使用各代画布像素。
export const spireLayouts = {
  '1': {
    width: 512, height: 512,
    art: { x: 133, y: 94, width: 244, height: 183 },
    title: { x: 256, y: 82, width: 224, size: 24 },
    cost: { x: 122, y: 65, width: 36, size: 33 },
    type: { x: 256, y: 278, width: 49, size: 16, color: '#514c4d' },
    // 正文在缩放后的画布排版，实际字号为 size × scale。
    body: { x: 256, y: 355, width: 224, height: 122, size: 39, minSize: 12, scale: 0.57, lineHeight: 1.35 },
  },
  '2': {
    width: 750, height: 960,
    art: { x: 120, y: 139, width: 510, height: 386 },
    title: { x: 375, y: 124, width: 460, size: 52 },
    cost: { x: 106, y: 90, width: 76, size: 64 },
    type: { x: 375, y: 519, width: 95, size: 32, color: '#413b38' },
    body: { x: 375, y: 695, width: 460, height: 246, size: 40, minSize: 12, scale: 1, lineHeight: 1.35 },
  },
};

export type SpireLayout = (typeof spireLayouts)[keyof typeof spireLayouts];
