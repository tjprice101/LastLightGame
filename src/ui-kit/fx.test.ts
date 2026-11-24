// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { actionFx, sceneKick, setSceneKick } from './fx';
import { disposeFxLayer, fxLayer } from './fx-canvas';

describe('action feedback for saved successes', () => {
  const kick = vi.fn();
  let origin: HTMLButtonElement;
  let frames: FrameRequestCallback[];
  let now: number;
  const runFrames = (ms: number) => {
    for (let elapsed = 0; elapsed < ms && frames.length; elapsed += 16) {
      now += 16;
      frames.shift()!(now);
    }
  };

  beforeEach(() => {
    vi.useFakeTimers();
    frames = [];
    now = 0;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback));
    vi.stubGlobal('cancelAnimationFrame', () => { frames = []; });
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    // jsdom has no canvas drawing; the effect must still run its course without one.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    kick.mockClear();
    setSceneKick(kick);
    document.documentElement.dataset.motion = 'system';
    document.body.innerHTML = '<button>Upgrade</button>';
    origin = document.querySelector('button')!;
  });
  afterEach(() => {
    disposeFxLayer();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    delete document.documentElement.dataset.motion;
    delete document.documentElement.dataset.sceneQuality;
  });

  it('draws on one pointer-transparent canvas, pulses the scene, then leaves the page', () => {
    actionFx(origin, { amount: '+1,250', tone: 'gain', accent: '#fa8d63', kick: .8 });
    actionFx(origin, { kick: .2 });
    const canvases = document.querySelectorAll<HTMLCanvasElement>('canvas.lk-fx-root');
    expect(canvases).toHaveLength(1);
    expect(canvases[0]!.getAttribute('aria-hidden')).toBe('true');
    expect(fxLayer().field.particles.find(particle => particle.kind === 'text')).toMatchObject({ text: '+1,250', color: '#fa8d63' });
    expect(kick.mock.calls).toEqual([[.8], [.2]]);
    expect(frames).toHaveLength(1);
    runFrames(3000);
    expect(document.querySelector('canvas')).toBeNull();
    expect(frames).toHaveLength(0);
  });
  it('can be removed at once, which stops the frame loop', () => {
    const remove = actionFx(origin);
    expect(kick).toHaveBeenCalledWith(.5);
    remove();
    expect(fxLayer().field.alive).toBe(0);
    expect(document.querySelector('canvas')).toBeNull();
    expect(frames).toHaveLength(0);
  });
  it('plays inside an open dialog so it is not hidden under the top layer', () => {
    document.body.innerHTML = '<dialog open><button>Confirm</button></dialog>';
    actionFx(document.querySelector('button')!);
    expect(document.querySelector('dialog > canvas.lk-fx-root')).not.toBeNull();
  });
  it('halves the burst on low scene quality', () => {
    actionFx(origin, { kick: 1 });
    const full = fxLayer().field.particles.filter(particle => particle.kind === 'spark').length;
    fxLayer().field.clear();
    document.documentElement.dataset.sceneQuality = 'low';
    actionFx(origin, { kick: 1 });
    expect(fxLayer().field.particles.filter(particle => particle.kind === 'spark').length).toBe(full / 2);
  });
  it.each([
    ['the in-game setting', () => { document.documentElement.dataset.motion = 'reduced'; }],
    ['the device setting', () => { vi.stubGlobal('matchMedia', () => ({ matches: true })); }],
  ])('shows a still highlight and leaves the scene alone when motion is reduced by %s', (_, reduce) => {
    reduce();
    actionFx(origin, { amount: '+1' });
    sceneKick();
    expect(document.querySelector('canvas')).toBeNull();
    expect(kick).not.toHaveBeenCalled();
    expect(origin.hasAttribute('data-lk-confirmed')).toBe(true);
    vi.advanceTimersByTime(1400);
    expect(origin.hasAttribute('data-lk-confirmed')).toBe(false);
  });
  it('does nothing for a control that has left the page', () => {
    origin.remove();
    actionFx(origin);
    expect(document.querySelector('canvas')).toBeNull();
    expect(kick).not.toHaveBeenCalled();
  });
  it('pulses the scene alone for successes that already have a celebration', () => {
    sceneKick(.7);
    expect(kick).toHaveBeenCalledExactlyOnceWith(.7);
  });
});
