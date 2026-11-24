/**
 * Action effects canvas (D-498): one pointer-transparent 2D canvas above the page that draws the light of an
 * important action: an expanding ring, a burst of sparks with slow light motes, and the exact number rising.
 * Particles are pooled, drawn additively, and the canvas leaves the page (and its animation frame stops) as
 * soon as the last particle dies. Density halves while frames run slow or on low scene quality.
 *
 * `FxField` is the pure simulation (no DOM, deterministic); `fxLayer()` is the renderer. Callers use
 * `actionFx` in `fx.ts`, which owns the rules about when an effect may play.
 */

export type FxKind = 'ring' | 'spark' | 'mote' | 'text';

export interface FxParticle {
  kind: FxKind;
  group: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Milliseconds lived; negative while waiting out a delay. */
  age: number;
  life: number;
  size: number;
  color: string;
  text: string;
}

export interface BurstOptions {
  color: string;
  /** 0 to 1: how big the moment is. Scales ring reach and spark count. */
  strength: number;
  /** The exact, already formatted figure to float up. */
  amount?: string;
}

const goldenAngle = 2.39996;
/** Velocity is kept per second; sparks lose most of it within their life. */
const sparkDrag = 3.2;
const moteRise = 26;

/** A tiny local generator so spark spread varies per burst without touching any game RNG stream. */
function jitter(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export class FxField {
  readonly particles: FxParticle[] = [];
  private readonly pool: FxParticle[] = [];
  private nextGroup = 1;
  /** 1 at full detail; lowered under load. Read when a burst is created. */
  density = 1;

  get alive(): number { return this.particles.length; }

  private spawn(fields: Omit<FxParticle, 'text'> & { text?: string }): void {
    const particle = this.pool.pop() ?? ({} as FxParticle);
    Object.assign(particle, { text: '', ...fields });
    this.particles.push(particle);
  }

  /** Adds one action's ring, sparks, motes and number at (x, y). Returns its group for `cancel`. */
  burst(x: number, y: number, o: BurstOptions): number {
    const group = this.nextGroup++;
    const strength = Math.min(1, Math.max(0, o.strength));
    const random = jitter(group);
    const reach = 70 + 70 * strength;
    this.spawn({ kind: 'ring', group, x, y, vx: 0, vy: 0, age: 0, life: 560, size: reach, color: o.color });
    if (strength >= .6) this.spawn({ kind: 'ring', group, x, y, vx: 0, vy: 0, age: -90, life: 640, size: reach * 1.35, color: o.color });
    const sparks = Math.round((12 + 16 * strength) * this.density);
    for (let index = 0; index < sparks; index += 1) {
      const angle = index * goldenAngle + random() * .4;
      const speed = (260 + 340 * strength) * (.55 + random() * .6);
      this.spawn({ kind: 'spark', group, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: -random() * 40,
        life: 520 + random() * 260, size: 1.5 + random() * 1.5, color: o.color });
    }
    const motes = Math.round((5 + 7 * strength) * this.density);
    for (let index = 0; index < motes; index += 1) {
      const angle = random() * Math.PI * 2, distance = reach * (.2 + random() * .5);
      this.spawn({ kind: 'mote', group, x: x + Math.cos(angle) * distance, y: y + Math.sin(angle) * distance * .6,
        vx: (random() - .5) * 18, vy: -moteRise * (.6 + random() * .8), age: -60 - random() * 160, life: 900 + random() * 500,
        size: 6 + random() * 8, color: o.color });
    }
    if (o.amount) this.spawn({ kind: 'text', group, x, y, vx: 0, vy: 0, age: 0, life: 950, size: 26 + 6 * strength, color: o.color, text: o.amount });
    return group;
  }

  /** Advances every particle by `dt` milliseconds and returns dead ones to the pool. */
  step(dt: number): void {
    const seconds = dt / 1000, drag = Math.exp(-sparkDrag * seconds);
    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index]!;
      particle.age += dt;
      if (particle.age >= particle.life) { this.release(index); continue; }
      if (particle.age <= 0) continue;
      particle.x += particle.vx * seconds;
      particle.y += particle.vy * seconds;
      if (particle.kind === 'spark') { particle.vx *= drag; particle.vy = particle.vy * drag + 140 * seconds; }
    }
  }

  /** Removes one action's particles at once. */
  cancel(group: number): void {
    for (let index = this.particles.length - 1; index >= 0; index -= 1)
      if (this.particles[index]!.group === group) this.release(index);
  }

  clear(): void {
    while (this.particles.length) this.release(this.particles.length - 1);
  }

  private release(index: number): void {
    const [particle] = this.particles.splice(index, 1);
    this.pool.push(particle!);
  }
}

const easeOut = (t: number): number => 1 - (1 - t) ** 3;
/** Frames slower than this (about 40 per second) count as load. */
const slowFrameMs = 25;

class FxLayer {
  readonly field = new FxField();
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly sprites = new Map<string, HTMLCanvasElement | null>();
  private frameId = 0;
  private last = 0;
  private averageMs = 16;
  private width = 0;
  private height = 0;
  private textColor = '#f5f3ee';
  private font = 'serif';

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'lk-fx-root';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.ctx = this.canvas.getContext('2d');
  }

  /** Plays one action's effect at viewport point (x, y) inside `host`. Returns a function that removes it. */
  play(host: Element, x: number, y: number, o: BurstOptions): () => void {
    if (this.canvas.parentElement !== host) host.append(this.canvas);
    this.resize();
    const lowQuality = document.documentElement.dataset.sceneQuality === 'low';
    this.field.density = lowQuality || this.averageMs > slowFrameMs ? .5 : 1;
    const group = this.field.burst(x, y, o);
    if (!this.frameId) { this.last = performance.now(); this.frameId = requestAnimationFrame(this.frame); }
    return () => { this.field.cancel(group); if (!this.field.alive) this.sleep(); };
  }

  dispose(): void {
    this.field.clear();
    this.sleep();
    this.sprites.clear();
  }

  private resize(): void {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    const pixelWidth = Math.round(this.width * ratio), pixelHeight = Math.round(this.height * ratio);
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) { this.canvas.width = pixelWidth; this.canvas.height = pixelHeight; }
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    const root = getComputedStyle(document.documentElement);
    this.textColor = root.getPropertyValue('--text-primary').trim() || this.textColor;
    this.font = root.getPropertyValue('--display-font').trim() || this.font;
  }

  private sleep(): void {
    if (this.frameId) cancelAnimationFrame(this.frameId);
    this.frameId = 0;
    this.ctx?.clearRect(0, 0, this.width, this.height);
    this.canvas.remove();
  }

  private readonly frame = (now: number): void => {
    const dt = Math.min(50, Math.max(0, now - this.last));
    this.last = now;
    this.averageMs += (dt - this.averageMs) * .1;
    this.field.step(dt);
    if (!this.field.alive) { this.sleep(); return; }
    this.draw();
    this.frameId = requestAnimationFrame(this.frame);
  };

  /** A soft round light in one colour, drawn once and reused. */
  private sprite(color: string): HTMLCanvasElement | null {
    if (this.sprites.has(color)) return this.sprites.get(color)!;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const ctx = sprite.getContext('2d');
    if (ctx) {
      const light = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      light.addColorStop(0, this.textColor);
      light.addColorStop(.25, color);
      light.addColorStop(1, 'transparent');
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, 64, 64);
    }
    if (this.sprites.size > 24) this.sprites.clear();
    this.sprites.set(color, ctx ? sprite : null);
    return ctx ? sprite : null;
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.globalCompositeOperation = 'lighter';
    for (const particle of this.field.particles) {
      if (particle.age <= 0) continue;
      const t = particle.age / particle.life;
      if (particle.kind === 'ring') {
        const radius = particle.size * easeOut(t), fade = (1 - t) ** 1.6;
        ctx.strokeStyle = particle.color;
        ctx.globalAlpha = fade * .35;
        ctx.lineWidth = 10 * (1 - t) + 2;
        ctx.beginPath(); ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = fade;
        ctx.lineWidth = 2.5 * (1 - t) + .5;
        ctx.beginPath(); ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2); ctx.stroke();
      } else if (particle.kind === 'spark') {
        const fade = 1 - t, tail = .045;
        ctx.globalAlpha = fade;
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = particle.size;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(particle.x - particle.vx * tail, particle.y - particle.vy * tail); ctx.lineTo(particle.x, particle.y); ctx.stroke();
        const glow = this.sprite(particle.color), size = particle.size * 6;
        if (glow) ctx.drawImage(glow, particle.x - size / 2, particle.y - size / 2, size, size);
      } else if (particle.kind === 'mote') {
        const glow = this.sprite(particle.color);
        ctx.globalAlpha = Math.sin(Math.PI * t) * .8;
        if (glow) ctx.drawImage(glow, particle.x - particle.size, particle.y - particle.size, particle.size * 2, particle.size * 2);
      } else {
        const pop = t < .18 ? .8 + .32 * easeOut(t / .18) : 1.12 - .12 * Math.min(1, (t - .18) / .3);
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = t < .1 ? t / .1 : t > .6 ? 1 - (t - .6) / .4 : 1;
        // Rises from the control, but never off the top of the viewport.
        ctx.translate(particle.x, Math.max(particle.size, particle.y - 90 * easeOut(t)));
        ctx.scale(pop, pop);
        ctx.font = `700 ${Math.round(particle.size)}px ${this.font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 16;
        ctx.fillStyle = this.textColor;
        ctx.fillText(particle.text, 0, 0);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
}

let layer: FxLayer | null = null;

/** The one effects canvas, created on first use. */
export function fxLayer(): FxLayer {
  return layer ??= new FxLayer();
}

/** Stops and forgets the canvas (tests, and teardown). */
export function disposeFxLayer(): void {
  layer?.dispose();
  layer = null;
}
