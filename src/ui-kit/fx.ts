/**
 * Action feedback (D-496, D-497, D-498): an important action is answered by a ring, a burst of sparks and
 * light motes, the exact number rising, and a pulse through the living scene, drawn on the one effects canvas
 * (`fx-canvas.ts`). Call it only after the change has been saved (Level up, Buy, Claim, Equip ...), never for
 * a failed or cancelled action and never for an ordinary click (tabs, Back and filters stay quiet). Entering a
 * battle or screen saves nothing, so it may play on press. Everything here is finite, ignores the pointer,
 * cleans up after itself, and is replaced by a still highlight when motion is reduced.
 */
import { fxLayer } from './fx-canvas';
import { motionAllowed } from './motion';

let kickScene: (amount?: number) => void = () => {};

/** Connects feedback to the living scene. Called once, with the backdrop's `kick`. */
export function setSceneKick(kick: (amount?: number) => void): void {
  kickScene = kick;
}

/** The scene breathes once. For saved successes that already have their own celebration on screen. */
export function sceneKick(amount = .5): void {
  if (motionAllowed()) kickScene(amount);
}

export interface ActionFxOptions {
  /** A CSS colour; defaults to the accent the origin inherits. */
  accent?: string;
  /** The exact, already formatted figure to float up, such as `+1,250` or `Lv. 16`. */
  amount?: string;
  /** `gain` draws in the gain colour instead of the accent. */
  tone?: 'gain' | 'spend';
  /** How big the moment is, 0 to 1: the ring's reach, the spark count and the pulse through the scene. */
  kick?: number;
}

const stillMs = 1400;
const fallbackColor = '#f4f4f5';

function cssColor(element: Element, name: string): string {
  return getComputedStyle(element).getPropertyValue(name).trim();
}

/** Plays the feedback from the centre of `origin`. Returns a function that removes it at once. */
export function actionFx(origin: Element, options: ActionFxOptions = {}): () => void {
  if (!origin.isConnected) return () => {};
  if (!motionAllowed()) {
    origin.setAttribute('data-lk-confirmed', '');
    const timer = setTimeout(() => origin.removeAttribute('data-lk-confirmed'), stillMs);
    return () => { clearTimeout(timer); origin.removeAttribute('data-lk-confirmed'); };
  }
  const box = origin.getBoundingClientRect();
  const color = options.accent
    ?? (options.tone === 'gain' ? cssColor(origin, '--tone-gain') : cssColor(origin, '--accent') || cssColor(document.documentElement, '--ui-accent'));
  const strength = Math.min(1, Math.max(0, options.kick ?? .5));
  // An open dialog is in the top layer; feedback for a control inside it must be too.
  const host = origin.closest('dialog[open]') ?? document.body;
  const remove = fxLayer().play(host, box.left + box.width / 2, box.top + box.height / 2, { color: color || fallbackColor, strength, amount: options.amount });
  kickScene(strength);
  return remove;
}
