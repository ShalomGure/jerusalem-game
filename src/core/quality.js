// Graphics quality: low / medium / high.
// "auto" (the default) picks a level from the device (graphics chip, memory, cores, phone or
// computer) and then lowers or raises the render resolution while the game runs, to keep it smooth.
// A level the player picks in the start screen is saved and used as is.
// The level is read once at start, so a change reloads the page.

const KEY = 'temple-quality';

export const LEVELS = {
  low: {
    label: 'נמוכה',
    pixelRatio: 1, minPixelRatio: .6, antialias: false,
    shadowMap: 0, softShadows: false, anisotropy: 2,
    nearPeople: { civ: 30, spec: 16 }, nearRadius: 32, farPeople: 650, shadowEvery: 1,
  },
  medium: {
    label: 'בינונית',
    pixelRatio: 1.5, minPixelRatio: .75, antialias: false,
    shadowMap: 1024, softShadows: false, anisotropy: 4,
    nearPeople: { civ: 60, spec: 28 }, nearRadius: 42, farPeople: 1000, shadowEvery: 2,
  },
  high: {
    label: 'גבוהה',
    pixelRatio: 2, minPixelRatio: 1, antialias: true,
    shadowMap: 2048, softShadows: true, anisotropy: 16,
    nearPeople: { civ: 90, spec: 40 }, nearRadius: 50, farPeople: 1500, shadowEvery: 1,
  },
};

function saved() {
  try {
    const u = new URLSearchParams(location.search).get('quality');
    if (u && (u === 'auto' || LEVELS[u])) return u;
    const s = localStorage.getItem(KEY);
    if (s && (s === 'auto' || LEVELS[s])) return s;
  } catch (_) {}
  return 'auto';
}

// What the graphics chip calls itself (empty when the browser hides it).
function gpuName() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return '';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    return name;
  } catch (_) { return '' }
}

export function detect() {
  const nav = navigator, gpu = gpuName();
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) return { level: 'low', gpu };
  const mem = nav.deviceMemory || 8, cores = nav.hardwareConcurrency || 8;
  const phone = /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent || '') ||
    (nav.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);
  let score = 0;
  if (/nvidia|geforce|rtx|gtx|quadro|radeon (rx|pro)|\brx ?\d{3,4}|apple m\d|apple gpu/i.test(gpu)) score += 2;
  if (/intel.*\b(hd|uhd) graphics|mali|adreno ?[1-5]\d\d\b|powervr|videocore|vivante|tegra/i.test(gpu)) score -= 2;
  if (mem <= 2) score -= 2; else if (mem <= 4) score -= 1;
  if (cores <= 2) score -= 2; else if (cores <= 4) score -= 1;
  if (phone) score -= 2;
  return { level: score >= 1 ? 'high' : score >= -1 ? 'medium' : 'low', gpu };
}

export const choice = saved();
const found = choice === 'auto' ? detect() : { level: choice, gpu: '' };
export const level = found.level;
export const GFX = Object.assign({ level, auto: choice === 'auto', gpu: found.gpu }, LEVELS[level]);

export function setChoice(c) {
  try { localStorage.setItem(KEY, c) } catch (_) {}
  const u = new URL(location.href); u.searchParams.delete('quality');
  location.replace(u.href);
}

// Lowers the render resolution when frames come too slowly, and raises it back when there is room.
// Only in "auto". Call tick(dt) once a frame.
export function resolutionGovernor(renderer) {
  const dpr = window.devicePixelRatio || 1;
  const max = Math.min(dpr, GFX.pixelRatio), min = Math.min(max, GFX.minPixelRatio);
  let pr = max, acc = 0, n = 0, warm = 2.5, calm = 0, okWins = 0;
  const set = v => { pr = Math.round(v * 100) / 100; renderer.setPixelRatio(pr) };
  set(pr);
  return {
    get pixelRatio() { return pr },
    tick(dt) {
      if (!GFX.auto) return;
      if (warm > 0) { warm -= dt; return }            // shaders still compiling at start
      if (dt > .25) return;                           // a one-off hitch (tab switch, building a city block)
      acc += dt; n++; calm -= dt;
      if (acc < 1.5) return;
      const avg = acc / n; acc = 0; n = 0;
      if (avg > 1 / 40 && pr > min) { set(Math.max(min, pr - (avg > 1 / 25 ? .25 : .12))); calm = 8; okWins = 0 }
      else if (avg < 1 / 55) { if (++okWins >= 3 && calm <= 0 && pr < max) { set(Math.min(max, pr + .1)); okWins = 0 } }
      else okWins = 0;
    },
  };
}
