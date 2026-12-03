/* PQ-001 is an articulated, transparent illustration. All landmarks below are
   fractions of the source artwork so the same motion works at every size. */
const TAU = 2 * Math.PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const bell = (x, center, width) => Math.exp(-(((x - center) / width) ** 2));

const eyes = [
  { x: .772, y: .176, rx: .015, ry: .014 },
  { x: .846, y: .173, rx: .0072, ry: .009 }
];

function surface() {
  const canvas = document.createElement('canvas');
  return { canvas, ctx: canvas.getContext('2d') };
}

// Intervals vary independently, so breathing, glances, blinks and ear flicks
// do not reset together when an animation cycle ends.
export function createPerformance(random = Math.random) {
  let nextBlink = 1.8, blinkStart = -1, doubleBlink = false;
  let nextEar = 1.1, earStart = -2, earSide = 0;
  let nextLook = 1.3, lookStart = 0, startLook = 0, targetLook = 0, look = 0;
  return function pose(t) {
    if (t >= nextBlink) {
      blinkStart = t;
      doubleBlink = !doubleBlink && random() < .18;
      nextBlink = t + (doubleBlink ? .35 : 2.8 + random() * 4.1);
    }
    if (t >= nextEar) {
      earStart = t;
      earSide = random() < .62 ? 0 : 1;
      nextEar = t + 3 + random() * 4.8;
    }
    if (t >= nextLook) {
      startLook = look;
      targetLook = (random() - .5) * 2;
      lookStart = t;
      nextLook = t + 2.2 + random() * 3.1;
    }
    look = startLook + (targetLook - startLook) * smooth(0, .85, t - lookStart);
    const eyelid = t - blinkStart;
    const flick = t - earStart;
    return {
      breath: Math.sin(t * TAU / 3.9) * .78 + Math.sin(t * TAU / 5.7) * .22,
      look,
      nod: .62 * Math.sin(t * .93) + .38 * look,
      blink: smooth(0, .08, eyelid) * (1 - smooth(.10, .22, eyelid)),
      ear: flick < .55 ? Math.sin(flick * 15) * Math.sin(Math.PI * flick / .55) : 0,
      earSide,
      time: t
    };
  };
}

function drawLids(ctx, original, pose, w, h) {
  if (pose.blink < .01) return;
  for (const eye of eyes) {
    const x = eye.x * w, y = eye.y * h, rx = eye.rx * w, ry = eye.ry * h;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, -.06, 0, TAU);
    ctx.clip();
    // Pull adjacent fur over the luminous iris. A paused frame retains its lids.
    const top = y - ry;
    const closed = ry * 1.64 * pose.blink;
    ctx.drawImage(original, x - rx, top - ry * .72, 2 * rx, ry * .72,
      x - rx, top, 2 * rx, closed);
    ctx.drawImage(original, x - rx, y + ry, 2 * rx, ry * .55,
      x - rx, y + ry - ry * .40 * pose.blink, 2 * rx, ry * .42 * pose.blink);
    if (pose.blink > .73) {
      ctx.strokeStyle = 'rgba(32,23,29,' + ((pose.blink - .73) * 3) + ')';
      ctx.lineWidth = Math.max(.65, h * .002);
      ctx.beginPath();
      ctx.moveTo(x - rx, y + ry * .15);
      ctx.quadraticCurveTo(x, y + ry * .8, x + rx, y + ry * .1);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function renderPose(output, source, face, spine, pose) {
  const { width: w, height: h } = source;
  face.ctx.clearRect(0, 0, w, h);
  face.ctx.drawImage(source, 0, 0);
  drawLids(face.ctx, source, pose, w, h);
  spine.ctx.clearRect(0, 0, w, h);

  // The head bends above the collar. The rib cage expands around the waist.
  const row = Math.max(2, Math.ceil(h / 100));
  const lift = y => y * h - h * (.010 * pose.breath * (1 - smooth(.13, 1, y))
    + .009 * pose.nod * (1 - smooth(.21, .53, y)));
  for (let sy = 0; sy < h; sy += row) {
    const end = Math.min(sy + row, h);
    const y = sy / h;
    const head = 1 - smooth(.21, .57, y);
    const expand = .009 * pose.breath * bell(y, .70, .19);
    const dx = w * ((.011 * pose.look + .0045 * pose.nod) * head - .65 * expand);
    spine.ctx.drawImage(face.canvas, 0, sy, w, end - sy, dx, lift(y),
      w * (1 + expand), lift(end / h) - lift(y));
  }

  output.clearRect(0, 0, w, h);
  const strip = Math.max(3, Math.ceil(w / 112));
  const neck = Math.round(.42 * h);
  const earCenter = pose.earSide === 0 ? .655 : .80;
  for (let sx = 0; sx < w; sx += strip) {
    const sw = Math.min(strip, w - sx);
    const x = (sx + .5 * sw) / w;
    const loose = 1 - smooth(.03, .57, x);
    const wind = h * loose * (.023 * Math.sin(pose.time * 2.3 + x * 13)
      + .009 * Math.sin(pose.time * 3.8 - x * 19));
    const tilt = h * .095 * pose.nod * (x - .72) * smooth(.48, .64, x);
    const twitch = h * .023 * pose.ear * bell(x, earCenter, .042);
    const top = tilt + twitch + wind;
    const collar = neck + .18 * tilt + wind;
    const bottom = h + .55 * wind;
    output.drawImage(spine.canvas, sx, 0, sw, neck, sx, top, sw, collar - top);
    output.drawImage(spine.canvas, sx, neck, sw, h - neck, sx, collar, sw, bottom - collar);
  }
}

export function animateSurvivor(stage) {
  const poster = stage.querySelector('img');
  const canvas = stage.querySelector('canvas');
  const output = canvas.getContext('2d');
  if (!output) return;
  const face = surface(), spine = surface(), rest = surface();
  if (![face, spine, rest].every(s => s.ctx)) return;

  const pose = createPerformance();
  let time = 0, last = null, frame = 0, inView = true, ready = false, disposed = false;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint() {
    renderPose(output, rest.canvas, face, spine, pose(time));
  }
  function tick(now) {
    if (last === null || now - last >= 1000 / 28) {
      if (last !== null) time += Math.min((now - last) / 1000, .10);
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
    if (ready && !disposed && !paused && inView && !document.hidden) {
      frame = requestAnimationFrame(tick);
    }
  }
  function resize() {
    if (!poster.naturalWidth || disposed) return;
    const width = Math.min(960, Math.max(64, Math.round(stage.clientWidth * Math.min(devicePixelRatio, 1.4))));
    const height = Math.round(width * poster.naturalHeight / poster.naturalWidth);
    if (ready && width === canvas.width) return;
    for (const item of [canvas, rest.canvas, face.canvas, spine.canvas]) {
      item.width = width;
      item.height = height;
    }
    rest.ctx.drawImage(poster, 0, 0, width, height);
    paint();
    stage.classList.add('performing');
    ready = true;
    schedule();
  }
  const size = new ResizeObserver(resize);
  size.observe(stage);
  const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); });
  visibility.observe(stage);
  poster.addEventListener('load', resize);
  document.addEventListener('visibilitychange', schedule);
  resize();
  return {
    pause(value) { paused = value; schedule(); },
    destroy() {
      disposed = true;
      schedule();
      size.disconnect();
      visibility.disconnect();
      poster.removeEventListener('load', resize);
      document.removeEventListener('visibilitychange', schedule);
      stage.classList.remove('performing');
    }
  };
}
