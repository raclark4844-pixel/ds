/** Canvas drawing for the bot galaxy. The component owns the words and buttons; this owns the sky. */
export type SceneBot = { team: number; slot: number; waiting: boolean };
export type SceneState = { playing: boolean; held: boolean; selected: number; team: number };
type Star = {
  r: number;
  a: number;
  h: number;
  size: number;
  glow: number;
  team: number;
  tw: number;
};
type Spot = { x: number; y: number; scale: number };
type Rect = { x: number; y: number; w: number; h: number };

const TURN = Math.PI * 2;
const SLOTS = [0.36, 0.57, 0.77, 0.97];
const CORE = 0.1;
const YELLOW = "#ffe14a";
const twist = (r: number) => Math.pow(r, 0.7) * 2.5;

function seeded(seed: number) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

function glowSprite(color: string, core: string) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 128;
  const g = sprite.getContext("2d");
  if (g) {
    const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    fill.addColorStop(0, core);
    fill.addColorStop(0.12, color);
    fill.addColorStop(0.4, `${color}40`);
    fill.addColorStop(1, `${color}00`);
    g.fillStyle = fill;
    g.fillRect(0, 0, 128, 128);
  }
  return sprite;
}

export function startGalaxy({
  root,
  canvas,
  nodes,
  colors,
  bots,
  state,
  still,
}: {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  nodes: HTMLElement[];
  colors: string[];
  bots: SceneBot[];
  state: SceneState;
  still: boolean;
}) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const g = context;
  const random = seeded(20261);
  const sprites = colors.map((color) => glowSprite(color, "#ffffff"));
  const haze = colors.map((color) => glowSprite(color, color));
  const white = glowSprite("#d8ccff", "#ffffff");
  const labels = nodes.map((node) => node.querySelector<HTMLElement>("[data-label]"));

  let width = 0;
  let height = 0;
  let dust: Star[] = [];
  let sky: { x: number; y: number; size: number; tw: number }[] = [];
  let sizes: { w: number; h: number }[] = [];
  const placed = nodes.map(() => ({ choice: 0, x: 0, y: 0, shown: false }));

  function build() {
    const small = width < 640;
    const perArm = small ? 130 : 260;
    dust = [];
    colors.forEach((_, team) => {
      for (let i = 0; i < perArm; i += 1) {
        const r = CORE + Math.pow(random(), 0.75) * 1.05;
        const spread = (random() + random() + random() - 1.5) * (0.5 - r * 0.16);
        dust.push({
          r,
          a: (team / colors.length) * TURN + twist(r) + spread,
          h: (random() - 0.5) * 0.14 * (1.2 - r),
          size: 0.6 + random() * 1.7,
          glow: random() < 0.09 ? 7 + random() * 9 : 0,
          team,
          tw: random() * TURN,
        });
      }
    });
    // The bright bulge in the middle.
    for (let i = 0; i < (small ? 130 : 260); i += 1) {
      const r = Math.pow(random(), 1.7) * 0.34;
      dust.push({
        r,
        a: random() * TURN,
        h: (random() - 0.5) * 0.2 * (1 - r * 2),
        size: 0.6 + random() * 1.5,
        glow: random() < 0.08 ? 8 : 0,
        team: -1,
        tw: random() * TURN,
      });
    }
    sky = Array.from({ length: small ? 70 : 170 }, () => ({
      x: random(),
      y: random(),
      size: 0.4 + random() * 1.1,
      tw: random() * TURN,
    }));
  }

  function resize() {
    const next = { w: root.clientWidth, h: root.clientHeight };
    if (!next.w || !next.h) return;
    const rebuild = !dust.length || next.w < 640 !== width < 640;
    width = next.w;
    height = next.h;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    sizes = labels.map((label) => ({ w: label?.offsetWidth ?? 0, h: label?.offsetHeight ?? 0 }));
    if (rebuild) build();
  }

  let spin = 0.35;
  let clock = 0;
  let last = 0;
  let intro = still ? 1 : 0;
  let frame = 0;
  let push = 0;
  const aim = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  let shot = { at: 4, x: 0.2, y: 0.15, dir: 1 };

  function project(r: number, a: number, h: number): Spot {
    const reach = Math.min(width * 0.44, height * 0.8);
    const pitch = Math.min(1, Math.max(0.56, (height * 0.41) / reach)) + tilt.y * 0.09;
    const flat = Math.sqrt(Math.max(0, 1 - pitch * pitch));
    const angle = a + spin + tilt.x * 0.16;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const scale = 1 / (1 - (z * flat + h * pitch) * 0.2);
    return {
      x: width / 2 + x * reach * scale,
      y: height / 2 + (z * pitch - h * flat) * reach * scale,
      scale,
    };
  }

  function stamp(sprite: HTMLCanvasElement, p: Spot, size: number, alpha: number) {
    g.globalAlpha = Math.max(0, Math.min(1, alpha));
    g.drawImage(sprite, p.x - size / 2, p.y - size / 2, size, size);
  }

  const lit = (team: number) => (state.team < 0 || state.team === team ? 1 : 0.16);

  function paint() {
    const grow = 1 - Math.pow(1 - intro, 3);
    const unit = Math.min(width, height * 1.5) / 900;
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, width, height);
    g.globalCompositeOperation = "lighter";

    g.fillStyle = "#cfd6ff";
    for (const star of sky) {
      g.globalAlpha = 0.25 + 0.3 * Math.sin(clock * 1.3 + star.tw);
      if (g.globalAlpha <= 0.02) continue;
      g.fillRect(star.x * width - tilt.x * 8, star.y * height - tilt.y * 8, star.size, star.size);
    }

    colors.forEach((_, team) => {
      for (const r of [0.3, 0.55, 0.82]) {
        const p = project(r * grow, (team / colors.length) * TURN + twist(r), 0);
        stamp(haze[team], p, (430 - r * 110) * Math.max(unit, 0.55), 0.15 * lit(team) * grow);
      }
    });

    for (const star of dust) {
      const p = project(star.r * grow, star.a, star.h);
      const twinkle = 0.62 + 0.38 * Math.sin(clock * 1.8 + star.tw);
      const strength = twinkle * (star.team < 0 ? 1 : lit(star.team)) * grow;
      if (star.glow) {
        stamp(star.team < 0 ? white : sprites[star.team], p, star.glow * 1.8 * p.scale, strength);
      } else {
        g.globalAlpha = strength * 0.85;
        g.fillStyle = star.team < 0 ? "#efe6ff" : colors[star.team];
        const size = star.size * p.scale;
        g.fillRect(p.x, p.y, size, size);
      }
    }

    const center: Spot = { x: width / 2, y: height / 2, scale: 1 };
    const beat = 1 + Math.sin(clock * 1.6) * 0.05;
    stamp(haze[0], center, 420 * Math.max(unit, 0.6) * beat, 0.35);
    stamp(white, center, 300 * Math.max(unit, 0.6) * beat, 0.95);

    const spots = bots.map((bot) => {
      const r = SLOTS[bot.slot];
      const lean = bot.slot % 2 ? 0.1 : -0.1;
      return project(r * grow, (bot.team / colors.length) * TURN + twist(r) + lean, 0);
    });

    bots.forEach((bot, i) => {
      const p = spots[i];
      const chosen = state.selected === i;
      const strength = chosen ? 1 : lit(bot.team);
      const bend = 0.16;
      const mid = {
        x: (p.x + center.x) / 2 + (p.y - center.y) * bend,
        y: (p.y + center.y) / 2 - (p.x - center.x) * bend,
      };
      g.globalAlpha = (chosen ? 0.95 : 0.26) * strength * grow;
      g.strokeStyle = colors[bot.team];
      g.lineWidth = chosen ? 2 : 1;
      g.beginPath();
      g.moveTo(center.x, center.y);
      g.quadraticCurveTo(mid.x, mid.y, p.x, p.y);
      g.stroke();

      // A spark of light carries each update back to the lead bot.
      const t = 1 - ((clock * (chosen ? 0.5 : 0.2) + i * 0.37) % 1);
      const u = 1 - t;
      const spark = {
        x: u * u * center.x + 2 * u * t * mid.x + t * t * p.x,
        y: u * u * center.y + 2 * u * t * mid.y + t * t * p.y,
        scale: 1,
      };
      stamp(sprites[bot.team], spark, chosen ? 26 : 15, strength * grow * Math.min(1, u * 5));

      const throb = 1 + Math.sin(clock * 2 + i) * 0.08;
      const size = (chosen ? 92 : 58) * p.scale * throb * (width < 640 ? 0.78 : 1);
      stamp(sprites[bot.team], p, size, strength * grow);
      stamp(sprites[bot.team], p, size * 0.55, strength * grow);

      if (bot.waiting) {
        g.strokeStyle = YELLOW;
        g.lineWidth = 2;
        g.globalAlpha = 0.95 * strength * grow;
        g.beginPath();
        g.arc(p.x, p.y, 13, 0, TURN);
        g.stroke();
        const ripple = (clock * 0.55 + i * 0.21) % 1;
        g.globalAlpha = (1 - ripple) * 0.7 * strength * grow;
        g.beginPath();
        g.arc(p.x, p.y, 13 + ripple * 22, 0, TURN);
        g.stroke();
      }
    });

    const since = clock - shot.at;
    if (since > 0 && since < 0.9) {
      const x = (shot.x + since * 0.42 * shot.dir) * width;
      const y = (shot.y + since * 0.2) * height;
      const tail = g.createLinearGradient(x, y, x - 110 * shot.dir, y - 38);
      tail.addColorStop(0, "#ffffff");
      tail.addColorStop(1, "#ffffff00");
      g.globalAlpha = Math.sin((since / 0.9) * Math.PI);
      g.strokeStyle = tail;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 110 * shot.dir, y - 38);
      g.stroke();
    } else if (since >= 0.9) {
      const dir = random() < 0.5 ? 1 : -1;
      shot = {
        at: clock + 4 + random() * 5,
        x: dir > 0 ? random() * 0.4 : 1 - random() * 0.4,
        y: random() * 0.5,
        dir,
      };
    }

    return { spots, grow };
  }

  /** Puts each label beside its star, moving or hiding it when another label is in the way. */
  function arrange(spots: Spot[], grow: number) {
    const taken: Rect[] = [{ x: width / 2 - 62, y: height / 2 - 28, w: 124, h: 56 }];
    spots.forEach((p) => taken.push({ x: p.x - 7, y: p.y - 7, w: 14, h: 14 }));
    const rank = (i: number) =>
      state.selected === i ? 0 : bots[i].waiting ? 1 : 2 + bots[i].slot / 9;
    const order = bots.map((_, i) => i).sort((a, b) => rank(a) - rank(b) || a - b);
    for (const i of order) {
      const node = nodes[i];
      const label = labels[i];
      const p = spots[i];
      const { w, h } = sizes[i];
      const slot = placed[i];
      const gap = 17;
      const options = [
        { x: -w / 2, y: gap },
        { x: -w / 2, y: -gap - h },
        { x: gap, y: -h / 2 },
        { x: -gap - w, y: -h / 2 },
      ].map((o) => ({
        x: Math.min(Math.max(o.x, 6 - p.x), width - 6 - w - p.x),
        y: o.y,
      }));
      const fits = (o: { x: number; y: number }) => {
        const rect = { x: p.x + o.x - 3, y: p.y + o.y - 3, w: w + 6, h: h + 6 };
        if (rect.y < 2 || rect.y + rect.h > height - 2) return false;
        return !taken.some(
          (t) =>
            rect.x < t.x + t.w &&
            rect.x + rect.w > t.x &&
            rect.y < t.y + t.h &&
            rect.y + rect.h > t.y,
        );
      };
      const choices = [slot.choice, 0, 1, 2, 3];
      let choice = choices.find((c) => fits(options[c]));
      if (choice === undefined && state.selected === i) choice = p.y > height - 60 ? 1 : 0;
      const dimmed = state.selected !== i && lit(bots[i].team) < 1;
      const shown = choice !== undefined && !dimmed;
      if (choice !== undefined) {
        const o = options[choice];
        if (shown) taken.push({ x: p.x + o.x, y: p.y + o.y, w, h });
        const ease = slot.shown ? 0.18 : 1;
        slot.choice = choice;
        slot.x += (o.x - slot.x) * ease;
        slot.y += (o.y - slot.y) * ease;
      }
      slot.shown = shown;
      node.style.transform = `translate(${(p.x - 20).toFixed(1)}px, ${(p.y - 20).toFixed(1)}px)`;
      node.style.zIndex = state.selected === i ? "3" : "1";
      if (label) {
        label.style.transform = `translate(${(slot.x + 20).toFixed(1)}px, ${(slot.y + 20).toFixed(1)}px)`;
        label.style.opacity = shown ? String(grow) : "0";
        label.style.pointerEvents = shown ? "auto" : "none";
      }
    }
  }

  function tick(now: number) {
    const seconds = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (state.playing) {
      clock += seconds;
      if (!state.held && !drag) spin += seconds * 0.07;
      intro = Math.min(1, intro + seconds / 1.8);
      tilt.x += (aim.x - tilt.x) * 0.05;
      tilt.y += (aim.y - tilt.y) * 0.05;
    } else {
      intro = 1;
    }
    if (!drag) {
      spin += push;
      push *= 0.94;
      if (Math.abs(push) < 0.0001) push = 0;
    }
    const { spots, grow } = paint();
    arrange(spots, grow);
    frame = requestAnimationFrame(tick);
  }

  let drag: { x: number; moved: number } | null = null;
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    drag = { x: event.clientX, moved: 0 };
    push = 0;
  };
  const move = (event: PointerEvent) => {
    const rect = root.getBoundingClientRect();
    if (drag) {
      const step = event.clientX - drag.x;
      drag.x = event.clientX;
      drag.moved += Math.abs(step);
      push = still ? 0 : Math.max(-0.04, Math.min(0.04, (step / width) * -2.4));
      spin -= (step / width) * 2.4;
    } else if (event.pointerType === "mouse") {
      aim.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      aim.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    }
  };
  let swallow = false;
  const up = () => {
    swallow = Boolean(drag && drag.moved > 8);
    drag = null;
  };
  // Letting go after a drag should not also choose the bot under the pointer.
  const click = (event: MouseEvent) => {
    if (swallow && event.detail > 0) event.stopPropagation();
    swallow = false;
  };
  const leave = () => {
    aim.x = 0;
    aim.y = 0;
  };

  resize();
  document.fonts?.ready.then(resize);
  const sized = new ResizeObserver(resize);
  sized.observe(root);
  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entry.isIntersecting) frame = requestAnimationFrame(tick);
  });
  seen.observe(root);
  root.addEventListener("pointerdown", down);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("click", click, true);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  return () => {
    cancelAnimationFrame(frame);
    sized.disconnect();
    seen.disconnect();
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("click", click, true);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
}
