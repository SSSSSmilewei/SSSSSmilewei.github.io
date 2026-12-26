// 像素地球仪：页头的小图标和语言菜单里的大球是同一个
const LAND = { // 每 10 度一条：哪些经度是陆地
  80: [[-100, -65], [-60, -20]], 70: [[-165, -88], [-80, -66], [-55, -22], [14, 30], [50, 180]], 60: [[-165, -65], [-48, -42], [6, 180]], 50: [[-130, -57], [-8, 1], [3, 142], [156, 161]],
  40: [[-124, -70], [-9, 0], [8, 18], [21, 28], [28, 128], [139, 144]], 30: [[-117, -81], [-9, 35], [36, 60], [47, 121], [130, 134]], 20: [[-105, -97], [-90, -87], [-80, -75], [-17, 37], [40, 57], [72, 88], [92, 111], [120, 122]],
  10: [[-86, -72], [-71, -61], [-15, 50], [76, 80], [98, 100], [103, 109], [120, 126]], 0: [[-80, -50], [9, 43], [98, 104], [109, 118], [120, 123], [131, 141]], '-10': [[-78, -36], [13, 40], [47, 50], [125, 147]],
  '-20': [[-70, -40], [12, 35], [44, 48], [115, 148]], '-30': [[-71, -51], [17, 31], [115, 153]], '-40': [[-73, -63], [145, 148], [172, 177]], '-50': [[-75, -68]], '-80': [[-180, 180]], '-90': [[-180, 180]],
};
const isLand = (lat, lon) => { lon = ((((lon + Math.sin(lat * 1.7) * 2.5 + 180) % 360) + 360) % 360) - 180; return (LAND[Math.round((lat + Math.sin(lon / 7) * 1.6) / 10) * 10] ?? []).some(([a, b]) => lon >= a && lon <= b); };
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

// 世界语用的：各大洲的灯，和灯与灯之间的线
const CITIES = [[53, 23], [51, 0], [6, 3], [30, 31], [28, 77], [40, 116], [36, 140], [-6, 107], [-34, 151], [-34, 18], [-23, -46], [19, -99], [41, -74], [37, -120], [64, -21]];
const ROADS = [[0, 1], [0, 3], [0, 5], [1, 2], [3, 4], [4, 5], [5, 6], [4, 7], [7, 8], [2, 9], [2, 10], [10, 11], [11, 13], [12, 13], [12, 14], [14, 1], [6, 13], [8, 10], [3, 9]];
const vec = ([la, lo]) => { const a = (la * Math.PI) / 180, b = (lo * Math.PI) / 180; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; };

/** world：世界语模式，数字是已经过了多少帧，灯一盏盏亮起来，再连成网 */
export function drawGlobe(canvas, r, lon, lat, pins = [], world = -1) {
  const g = canvas.getContext('2d'), night = document.documentElement.dataset.theme === 'night', c = Math.floor(canvas.width / 2), m = Math.floor(canvas.height / 2), T = (lat * Math.PI) / 180;
  const sea = night ? ['#1b3c66', '#2c5a8f', '#4f8bc4'] : ['#3f86c0', '#6eaad6', '#a6d8f7'], green = night ? ['#2e6262', '#3f8a72', '#6ab58c'] : ['#4ba36d', '#7ccf8f', '#b4e8b4'], dot = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const edge = css('--line');
  g.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y); if (d > r + 0.3) continue;
    if (d > r - 0.75) { dot(c + x, m + y, edge); continue; }
    const X = x / r, Y = -y / r, Z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y)), la = Math.asin(Y * Math.cos(T) + Z * Math.sin(T)), lo = Math.atan2(X, Z * Math.cos(T) - Y * Math.sin(T)), light = Z * 0.75 - X * 0.35 + Y * 0.4 + ((x + y) & 1 ? 0.07 : -0.07), k = light > 0.8 ? 2 : light > 0.32 ? 1 : 0;
    dot(c + x, m + y, Math.abs(la) > 1.32 && la > 0 ? '#ffffff' : (isLand((la * 180) / Math.PI, (lo * 180) / Math.PI + lon) ? green : sea)[k]);
  }
  if (world >= 0) {
    const B = (lon * Math.PI) / 180, put = ([x, y, z], up, col, size = 1) => { // 转到正面的才画
      const X = x * Math.cos(B) - z * Math.sin(B), Z0 = x * Math.sin(B) + z * Math.cos(B), Y = y * Math.cos(T) - Z0 * Math.sin(T), Z = y * Math.sin(T) + Z0 * Math.cos(T);
      if (Z < 0.08) return; g.fillStyle = col; g.fillRect(Math.round(c + X * r * up), Math.round(m - Y * r * up), size, size);
    };
    ROADS.forEach(([i, j], n) => {
      const p = vec(CITIES[i]), q = vec(CITIES[j]), w = Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2]), steps = Math.ceil(w * r), grown = Math.min(1, (world - 12 - n * 1.5) / 12);
      for (let s = 1; s < steps * grown; s++) { const k = s / steps, a = Math.sin((1 - k) * w) / Math.sin(w), b = Math.sin(k * w) / Math.sin(w); put(p.map((v, e) => v * a + q[e] * b), 1 + Math.sin(k * Math.PI) * w * 0.07, (s + n * 3 - (world >> 1) + 9999) % 9 < 2 ? '#ffffff' : '#ffd9f0'); }
    });
    CITIES.forEach((q, i) => { if (world > i * 1.6) { const v = vec(q); put(v, 1, '#ffc94d', 2); if ((world + i * 7) % 24 < 5) put(v, 1, '#ffffff', 2); } });
    return;
  }
  for (const p of pins) { const a = (p.lat * Math.PI) / 180, b = ((p.lon - lon) * Math.PI) / 180, x = Math.cos(a) * Math.sin(b), y = Math.sin(a) * Math.cos(T) - Math.cos(a) * Math.cos(b) * Math.sin(T), z = Math.sin(a) * Math.sin(T) + Math.cos(a) * Math.cos(b) * Math.cos(T); if (z < 0.1) continue; const px = Math.round(c + x * r), py = Math.round(m - y * r); if (p.on) { for (const [i, j] of [[0, 0], [-1, -2], [0, -2], [1, -2], [-1, -3], [1, -3], [0, -3], [-1, -4], [0, -4], [1, -4], [0, -1], [-2, -3], [2, -3]]) dot(px + i, py + j, i === 0 && j === -3 ? '#ffffff' : '#e84a5f'); } else { dot(px, py, '#ffffff'); dot(px + 1, py, '#ffffff'); } }
}

export function setupLang() {
  const wrap = document.querySelector('.lang'), btn = wrap.querySelector('#lang'), shop = wrap.querySelector('#shop'), small = btn.querySelector('canvas'), big = shop.querySelector('canvas'), quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = [...shop.querySelectorAll('a')], pins = links.map((a) => (a.dataset.lat ? { lat: +a.dataset.lat, lon: +a.dataset.lon, a } : { lat: 24, lon: 20, a, world: true })), here = () => pins.find((p) => p.a.hasAttribute('aria-current')) ?? pins[0];
  let lon = 40, lat = 20, aim = here(), speed = 0, timer = 0, spin = here().lon, open = false, hover = false, age = 0;
  const paintAll = () => { drawGlobe(small, 6, spin, 20); if (open) drawGlobe(big, 26, lon, lat, pins.filter((p) => !p.world).map((p) => ({ ...p, on: p === aim })), aim.world ? age : -1); };
  // 只在打开或鼠标停在按钮上时转，平时一动不动，不耗资源
  function run() {
    clearInterval(timer);
    if (quiet) { age = 999; lon = aim.lon; lat = aim.lat * 0.6; paintAll(); return; }
    if (open || hover) timer = setInterval(() => { spin += hover || open ? 9 : 0; speed *= 0.9; age++; if (aim.world) { lon += Math.max(2.4, speed); lat += (aim.lat * 0.6 - lat) * 0.2; paintAll(); return; } const d = ((((aim.lon - lon + speed) % 360) + 540) % 360) - 180; lon += speed > 8 ? speed : d * 0.2; lat += (aim.lat * 0.6 - lat) * 0.2; paintAll(); }, 50);
    else { spin = here().lon; paintAll(); }
  }
  const set = (on) => { open = on; shop.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); if (on) { aim = here(); age = 0; lon = aim.lon - 200; speed = 46; } run(); };
  btn.addEventListener('click', () => set(!open));
  btn.addEventListener('pointerenter', () => { hover = true; run(); }); btn.addEventListener('pointerleave', () => { hover = false; run(); });
  for (const p of pins) for (const e of ['pointerenter', 'focus']) p.a.addEventListener(e, () => { if (aim !== p) age = 0; aim = p; if (quiet) run(); });
  document.addEventListener('click', (e) => { if (open && !e.target.closest('.lang')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { set(false); btn.focus(); } });
  new MutationObserver(paintAll).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  paintAll();
  return { close: () => set(false), refresh: run };
}
