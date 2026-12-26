// 画画用的小工具：随机、噪声、颜色
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const mix = (a, b, k) => a + (b - a) * k * k * (3 - 2 * k);
const grain = (x, y) => hash(x * 1.37 + y * 57.31 + 3.7);
/** 平滑的噪声，0–1，叠了三层。云、树叶、水泥墙的纹理都靠它 */
export const noise = (x, y) => {
  let v = 0;
  for (let o = 0, f = 1, a = 0.57; o < 3; o++, f *= 2, a /= 2) {
    const px = x * f + o * 17, py = y * f + o * 31, i = Math.floor(px), j = Math.floor(py), u = px - i;
    v += a * mix(mix(grain(i, j), grain(i + 1, j), u), mix(grain(i, j + 1), grain(i + 1, j + 1), u), py - j);
  }
  return v;
};
/** 按 0–1 的深浅从一排颜色里挑一个，交界处打散 */
export const tint = (colors, v, x, y) => colors[Math.max(0, Math.min(colors.length - 1, Math.floor(v * colors.length + ((x + y) & 1 ? 0.25 : -0.25))))];

/** 早晚的天空 */
export const SKY = {
  day: ['#8fd0fb', '#a9dcfd', '#c4e8ff', '#dcf2ff'],
  dusk: ['#8fb4ec', '#c3b8ee', '#f3bfdc', '#ffd9c2'],
  night: ['#0b1a38', '#10244a', '#17315f', '#214374'],
};
